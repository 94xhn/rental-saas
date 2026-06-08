// 与后端 Prisma 模型对应的前端类型。
// 注意：Prisma 的 Decimal 经 JSON 序列化后是【字符串】，金额统一按 string 处理后再 Number()。

export type RoomStatus = 'VACANT' | 'RENTED' | 'MAINTENANCE';
export type PaymentCycle = 'MONTHLY' | 'QUARTERLY' | 'HALF_YEAR' | 'YEARLY';
export type BillingDayMode = 'LEASE_START' | 'MONTH_FIRST';
export type BillType = 'RENT' | 'DEPOSIT' | 'UTILITY' | 'LATE_FEE';
export type BillStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'PARTIAL' | 'VOID';
export type LeaseStatus = 'PENDING_SIGN' | 'ACTIVE' | 'ENDED' | 'TERMINATED';

export interface Building {
  id: string;
  name: string;
  address?: string | null;
  createdAt: string;
  _count?: { rooms: number };
}

export interface Room {
  id: string;
  buildingId: string;
  roomNo: string;
  area?: string | null;
  baseRent: string;
  status: RoomStatus;
  building?: Building;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  idCardNo?: string | null;
  openid?: string | null;
}

export interface Bill {
  id: string;
  leaseId: string;
  type: BillType;
  periodStart: string | null;
  periodEnd: string | null;
  amount: string;
  dueDate: string;
  status: BillStatus;
  paidAmount: string;
  dedupeKey: string;
}

export interface Lease {
  id: string;
  roomId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: string;
  deposit: string;
  paymentCycle: PaymentCycle;
  billingDayMode: BillingDayMode;
  status: LeaseStatus;
  room?: Room & { building?: Building };
  tenant?: Tenant;
  bills?: Bill[];
}
