import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface PayInput {
  amount?: number;
  method?: 'WECHAT_PAY' | 'CASH';
  wxTransactionId?: string;
}

@Injectable()
export class BillsService {
  constructor(private readonly prisma: PrismaService) {}

  findByLease(leaseId: string) {
    return this.prisma.bill.findMany({
      where: { leaseId },
      orderBy: [{ type: 'asc' }, { periodStart: 'asc' }],
    });
  }

  /** 模拟收款：记一笔 Payment，累加 paidAmount，按是否结清更新状态 */
  async pay(id: string, input: PayInput) {
    const bill = await this.prisma.bill.findUnique({ where: { id } });
    if (!bill) throw new NotFoundException(`Bill ${id} not found`);

    const amount = input.amount ?? Number(bill.amount);

    return this.prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: {
          billId: id,
          amount,
          method: input.method ?? 'WECHAT_PAY',
          wxTransactionId: input.wxTransactionId,
          status: 'SUCCESS',
        },
      });

      const newPaid = Number(bill.paidAmount) + amount;
      const status = newPaid >= Number(bill.amount) ? 'PAID' : 'PARTIAL';

      return tx.bill.update({
        where: { id },
        data: { paidAmount: newPaid, status },
      });
    });
  }
}
