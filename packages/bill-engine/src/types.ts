// 账单引擎的领域类型（纯数据，不依赖任何框架/数据库）

/** 付款周期 */
export type PaymentCycle = 'MONTHLY' | 'QUARTERLY' | 'HALF_YEAR' | 'YEARLY';

/** 账单日对齐方式：按起租日整周期 / 按自然月（月初）对齐并对首末期按天比例 */
export type BillingDayMode = 'LEASE_START' | 'MONTH_FIRST';

/** 账单类型 */
export type BillType = 'RENT' | 'DEPOSIT' | 'UTILITY' | 'LATE_FEE';

/** 账单状态 */
export type BillStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'PARTIAL' | 'VOID';

/** 引擎输入：一份租约 */
export interface LeaseInput {
  id: string;
  /** 起租日 YYYY-MM-DD */
  startDate: string;
  /** 到期日 YYYY-MM-DD（含当天） */
  endDate: string;
  /** 月租金 */
  monthlyRent: number;
  /** 押金（0 表示不收押金，不生成押金账单） */
  deposit: number;
  paymentCycle: PaymentCycle;
  billingDayMode: BillingDayMode;
  /** 应缴日相对周期起始日提前的天数，默认 0（即周期起始日当天到期） */
  dueOffsetDays?: number;
}

/** 引擎输出：一条待落库的账单（不含 DB 主键） */
export interface GeneratedBill {
  leaseId: string;
  type: BillType;
  /** 计费周期起，押金类为 null */
  periodStart: string | null;
  /** 计费周期止，押金类为 null */
  periodEnd: string | null;
  amount: number;
  dueDate: string;
  /** 幂等键 = leaseId:type:periodStart，防重复出账 */
  dedupeKey: string;
}

/** 已落库账单（带状态），用于 mergeBills 做幂等/已缴保护 */
export interface StoredBill extends GeneratedBill {
  id: string;
  status: BillStatus;
  paidAmount: number;
}
