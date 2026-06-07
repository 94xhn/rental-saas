import { describe, expect, it } from 'vitest';
import { generateBills, mergeBills } from './index';
import type { LeaseInput, StoredBill } from './types';

const base: LeaseInput = {
  id: 'L1',
  startDate: '2025-01-01',
  endDate: '2025-12-31',
  monthlyRent: 3000,
  deposit: 3000,
  paymentCycle: 'MONTHLY',
  billingDayMode: 'MONTH_FIRST',
};

function toStored(lease: LeaseInput, paidIndex = -1): StoredBill[] {
  return generateBills(lease).map((b, i) => ({
    ...b,
    id: `b${i}`,
    status: i === paidIndex ? 'PAID' : 'PENDING',
    paidAmount: i === paidIndex ? b.amount : 0,
  }));
}

describe('generateBills — 基本周期', () => {
  it('整月对齐月付：1 押金 + 12 租金，每条 = 月租', () => {
    const bills = generateBills(base);
    const deposit = bills.filter((b) => b.type === 'DEPOSIT');
    const rent = bills.filter((b) => b.type === 'RENT');
    expect(deposit).toHaveLength(1);
    expect(deposit[0].amount).toBe(3000);
    expect(rent).toHaveLength(12);
    expect(rent.every((b) => b.amount === 3000)).toBe(true);
  });

  it('季付：1 押金 + 4 租金，每条 = 月租 × 3', () => {
    const rent = generateBills({ ...base, paymentCycle: 'QUARTERLY' }).filter(
      (b) => b.type === 'RENT',
    );
    expect(rent).toHaveLength(4);
    expect(rent.every((b) => b.amount === 9000)).toBe(true);
    expect(rent[0].periodStart).toBe('2025-01-01');
    expect(rent[0].periodEnd).toBe('2025-03-31');
  });

  it('deposit=0 时不生成押金账单', () => {
    expect(
      generateBills({ ...base, deposit: 0 }).filter((b) => b.type === 'DEPOSIT'),
    ).toHaveLength(0);
  });
});

describe('generateBills — 按天比例', () => {
  it('起租日 3/15 + MONTH_FIRST：首期 3/15–3/31 按 17/31 折算，之后整月', () => {
    const rent = generateBills({
      ...base,
      startDate: '2025-03-15',
      endDate: '2025-05-31',
    }).filter((b) => b.type === 'RENT');

    expect(rent[0].periodStart).toBe('2025-03-15');
    expect(rent[0].periodEnd).toBe('2025-03-31');
    expect(rent[0].amount).toBe(1645.16); // 3000 × 17 / 31

    expect(rent[1].periodStart).toBe('2025-04-01');
    expect(rent[1].periodEnd).toBe('2025-04-30');
    expect(rent[1].amount).toBe(3000);
  });

  it('LEASE_START 模式按起租日整周期对齐，不切月初', () => {
    const rent = generateBills({
      ...base,
      startDate: '2025-03-15',
      endDate: '2026-03-14',
      billingDayMode: 'LEASE_START',
    }).filter((b) => b.type === 'RENT');

    expect(rent).toHaveLength(12);
    expect(rent[0].periodStart).toBe('2025-03-15');
    expect(rent[0].periodEnd).toBe('2025-04-14');
    expect(rent.every((b) => b.amount === 3000)).toBe(true);
  });
});

describe('generateBills — 边界', () => {
  it('endDate 早于 startDate 抛错', () => {
    expect(() =>
      generateBills({ ...base, startDate: '2025-12-31', endDate: '2025-01-01' }),
    ).toThrow();
  });
});

describe('mergeBills — 幂等与已缴保护', () => {
  it('重复生成 + 对账：不产生任何重复账单', () => {
    const stored = toStored(base);
    const { toCreate } = mergeBills(stored, generateBills(base));
    expect(toCreate).toHaveLength(0);
  });

  it('改租金后重算：同周期不重复出账，已 PAID 账单受保护', () => {
    const stored = toStored(base, 1); // 第 1 条（首月租金）已支付
    const regenerated = generateBills({ ...base, monthlyRent: 3500 });
    const { toCreate, protectedPaid } = mergeBills(stored, regenerated);
    expect(toCreate).toHaveLength(0); // dedupeKey 不含金额，同周期不会重复创建
    expect(protectedPaid).toHaveLength(1);
    expect(protectedPaid[0].status).toBe('PAID');
  });
});
