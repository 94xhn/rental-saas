import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BuildingsService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: { name: string; address?: string }) {
    return this.prisma.building.create({ data });
  }

  findAll() {
    return this.prisma.building.findMany({
      include: { _count: { select: { rooms: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
