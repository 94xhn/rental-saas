import { addDays, addMonths, daysInclusive, firstDayOfMonth, fmt, parse } from './dates';
import type { GeneratedBill, LeaseInput, PaymentCycle, StoredBill } from './types';

export * from './types';

const CYCLE_MONTHS: Record<PaymentCycle, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  HALF_YEAR: 6,
  YEARLY: 12,
};

/** 四舍五入到分（2 位小数），消除浮点误差 */
function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function makeKey(leaseId: string, type: string, periodStart: string | null): string {
  return `${leaseId}:${type}:${periodStart ?? 'NA'}`;
}

/**
 * 根据一份租约生成应收账单（押金 + 周期性租金）。
 * 纯函数：相同输入永远得到相同输出，不读时钟、不碰 IO。
 *
 * 计费规则见 docs/数据模型设计.md 第 3 节。
 */
export function generateBills(lease: LeaseInput): GeneratedBill[] {
  const start = parse(lease.startDate);
  const end = parse(lease.endDate);
  if (end.getTime() < start.getTime()) {
    throw new Error(
      `endDate (${lease.endDate}) is before startDate (${lease.startDate})`,
    );
  }

  const bills: GeneratedBill[] = [];

  // 1) 押金账单：合同生效一次性，应缴日 = 起租日
  if (lease.deposit > 0) {
    bills.push({
      leaseId: lease.id,
      type: 'DEPOSIT',
      periodStart: null,
      periodEnd: null,
      amount: round2(lease.deposit),
      dueDate: lease.startDate,
      dedupeKey: makeKey(lease.id, 'DEPOSIT', null),
    });
  }

  // 2) 周期性租金账单
  const step = CYCLE_MONTHS[lease.paymentCycle];
  const dueOffset = lease.dueOffsetDays ?? 0;

  let cursor = start;
  let guard = 0; // 防御性上限，正常租约不会触发
  while (cursor.getTime() <= end.getTime() && guard++ < 1000) {
    const periodStart = cursor;

    // 名义周期：MONTH_FIRST 模式锚定到自然月 1 号，否则锚定起租日
    const nominalStart =
      lease.billingDayMode === 'MONTH_FIRST'
        ? firstDayOfMonth(periodStart)
        : periodStart;
    const nominalEnd = addDays(addMonths(nominalStart, step), -1);

    // 真实周期被租约到期日截断
    const periodEnd = nominalEnd.getTime() > end.getTime() ? end : nominalEnd;

    // 按天比例：真实天数 < 名义天数（首期非整月 / 末期被截断）时折算
    const actualDays = daysInclusive(periodStart, periodEnd);
    const nominalDays = daysInclusive(nominalStart, nominalEnd);
    const fullAmount = lease.monthlyRent * step;
    const amount =
      actualDays === nominalDays
        ? round2(fullAmount)
        : round2((fullAmount * actualDays) / nominalDays);

    const psStr = fmt(periodStart);
    bills.push({
      leaseId: lease.id,
      type: 'RENT',
      periodStart: psStr,
      periodEnd: fmt(periodEnd),
      amount,
      dueDate: fmt(addDays(periodStart, -dueOffset)),
      dedupeKey: makeKey(lease.id, 'RENT', psStr),
    });

    // 推进到名义周期结束的次日（保证按月初对齐时不漏不重）
    cursor = addDays(nominalEnd, 1);
  }

  return bills;
}

export interface MergeResult {
  /** 数据库里还没有的、需要新建的账单 */
  toCreate: GeneratedBill[];
  /** 已存在（同 dedupeKey）因而跳过的账单 */
  unchanged: StoredBill[];
  /** 已支付的账单：任何重算都不得改动它们 */
  protectedPaid: StoredBill[];
}

/**
 * 把"本次生成结果"与"库里已有账单"对账，实现幂等 + 已缴保护。
 * - 同 dedupeKey 已存在 → 不重复创建（防重复出账）
 * - 已 PAID 的账单单独列出，调用方不得覆盖/删除
 */
export function mergeBills(
  existing: StoredBill[],
  generated: GeneratedBill[],
): MergeResult {
  const byKey = new Map(existing.map((b) => [b.dedupeKey, b]));
  const toCreate: GeneratedBill[] = [];
  const unchanged: StoredBill[] = [];

  for (const g of generated) {
    const found = byKey.get(g.dedupeKey);
    if (found) {
      unchanged.push(found);
    } else {
      toCreate.push(g);
    }
  }

  const protectedPaid = existing.filter((b) => b.status === 'PAID');
  return { toCreate, unchanged, protectedPaid };
}
