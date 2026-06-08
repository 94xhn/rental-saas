import { Injectable, NotFoundException } from '@nestjs/common';
import {
  generateBills,
  mergeBills,
  type LeaseInput,
  type StoredBill,
} from '@rental-saas/bill-engine';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaseDto } from './dto/create-lease.dto';

/** Prisma @db.Date 读出来是 UTC 午夜的 Date，转回 'YYYY-MM-DD' 给账单引擎 */
function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

@Injectable()
export class LeasesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLeaseDto) {
    const lease = await this.prisma.lease.create({
      data: {
        roomId: dto.roomId,
        tenantId: dto.tenantId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        monthlyRent: dto.monthlyRent,
        deposit: dto.deposit,
        paymentCycle: dto.paymentCycle ?? 'MONTHLY',
        billingDayMode: dto.billingDayMode ?? 'MONTH_FIRST',
        lateFeeRatePerDay: dto.lateFeeRatePerDay ?? 0,
      },
    });
    // ⭐核心：建合同即出账单
    await this.regenerateBills(lease.id);
    return this.findOne(lease.id);
  }

  findAll(tenantId?: string) {
    return this.prisma.lease.findMany({
      where: tenantId ? { tenantId } : undefined,
      include: { room: { include: { building: true } }, tenant: true, bills: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 租客在线签约：合同从待签 → 生效，记签约时间 */
  async sign(id: string) {
    await this.prisma.lease.update({
      where: { id },
      data: { status: 'ACTIVE', signedAt: new Date() },
    });
    return this.findOne(id);
  }

  async findOne(id: string) {
    const lease = await this.prisma.lease.findUnique({
      where: { id },
      include: {
        room: { include: { building: true } },
        tenant: true,
        bills: { orderBy: [{ type: 'asc' }, { periodStart: 'asc' }] },
      },
    });
    if (!lease) throw new NotFoundException(`Lease ${id} not found`);
    return lease;
  }

  /**
   * ⭐账单引擎落地点：用纯逻辑 generateBills 生成账单，再用 mergeBills
   * 与库内已有账单对账（幂等防重复出账 + 已缴保护），只创建新增的。
   */
  async regenerateBills(leaseId: string): Promise<{ created: number }> {
    const lease = await this.prisma.lease.findUnique({
      where: { id: leaseId },
      include: { bills: true },
    });
    if (!lease) throw new NotFoundException(`Lease ${leaseId} not found`);

    const input: LeaseInput = {
      id: lease.id,
      startDate: toDateStr(lease.startDate),
      endDate: toDateStr(lease.endDate),
      monthlyRent: Number(lease.monthlyRent),
      deposit: Number(lease.deposit),
      paymentCycle: lease.paymentCycle,
      billingDayMode: lease.billingDayMode,
    };

    const existing: StoredBill[] = lease.bills.map((b) => ({
      id: b.id,
      leaseId: b.leaseId,
      type: b.type,
      periodStart: b.periodStart ? toDateStr(b.periodStart) : null,
      periodEnd: b.periodEnd ? toDateStr(b.periodEnd) : null,
      amount: Number(b.amount),
      dueDate: toDateStr(b.dueDate),
      dedupeKey: b.dedupeKey,
      status: b.status,
      paidAmount: Number(b.paidAmount),
    }));

    const { toCreate } = mergeBills(existing, generateBills(input));

    if (toCreate.length > 0) {
      await this.prisma.bill.createMany({
        data: toCreate.map((b) => ({
          leaseId: b.leaseId,
          type: b.type,
          periodStart: b.periodStart ? new Date(b.periodStart) : null,
          periodEnd: b.periodEnd ? new Date(b.periodEnd) : null,
          amount: b.amount,
          dueDate: new Date(b.dueDate),
          dedupeKey: b.dedupeKey,
        })),
      });
    }

    return { created: toCreate.length };
  }
}
