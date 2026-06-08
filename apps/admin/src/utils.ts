/** Decimal/字符串金额 → "¥1,234.56" */
export function money(v: string | number | null | undefined): string {
  if (v == null) return '-';
  const n = Number(v);
  return `¥${n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** ISO 日期串 → 'YYYY-MM-DD' */
export function ymd(v: string | null | undefined): string {
  if (!v) return '-';
  return v.slice(0, 10);
}

export const BILL_TYPE_LABEL: Record<string, string> = {
  RENT: '租金',
  DEPOSIT: '押金',
  UTILITY: '水电',
  LATE_FEE: '滞纳金',
};

export const BILL_STATUS_LABEL: Record<string, { text: string; color: string }> = {
  PENDING: { text: '待缴', color: 'orange' },
  PAID: { text: '已缴', color: 'green' },
  OVERDUE: { text: '逾期', color: 'red' },
  PARTIAL: { text: '部分', color: 'blue' },
  VOID: { text: '作废', color: 'default' },
};

export const CYCLE_LABEL: Record<string, string> = {
  MONTHLY: '月付',
  QUARTERLY: '季付',
  HALF_YEAR: '半年付',
  YEARLY: '年付',
};

export const ROOM_STATUS_LABEL: Record<string, { text: string; color: string }> = {
  VACANT: { text: '空置', color: 'green' },
  RENTED: { text: '已租', color: 'blue' },
  MAINTENANCE: { text: '维修', color: 'orange' },
};
