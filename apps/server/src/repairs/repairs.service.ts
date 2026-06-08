import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface CreateRepairInput {
  roomId: string;
  tenantId: string;
  title: string;
  description?: string;
  photos?: string[];
}

type RepairStatus = 'SUBMITTED' | 'PROCESSING' | 'DONE' | 'CLOSED';

@Injectable()
export class RepairsService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateRepairInput) {
    return this.prisma.repairOrder.create({
      data: {
        roomId: data.roomId,
        tenantId: data.tenantId,
        title: data.title,
        description: data.description,
        photos: data.photos ?? undefined,
      },
    });
  }

  findAll(tenantId?: string) {
    return this.prisma.repairOrder.findMany({
      where: tenantId ? { tenantId } : undefined,
      include: { room: { include: { building: true } }, tenant: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: RepairStatus) {
    const order = await this.prisma.repairOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException(`RepairOrder ${id} not found`);
    return this.prisma.repairOrder.update({
      where: { id },
      data: {
        status,
        handledAt: status === 'DONE' || status === 'CLOSED' ? new Date() : order.handledAt,
      },
    });
  }
}
