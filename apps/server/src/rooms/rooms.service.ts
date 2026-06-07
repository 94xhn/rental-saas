import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface CreateRoomInput {
  buildingId: string;
  roomNo: string;
  baseRent: number;
  area?: number;
}

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateRoomInput) {
    return this.prisma.room.create({ data });
  }

  findAll() {
    return this.prisma.room.findMany({
      include: { building: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: { building: true, leases: true },
    });
    if (!room) throw new NotFoundException(`Room ${id} not found`);
    return room;
  }
}
