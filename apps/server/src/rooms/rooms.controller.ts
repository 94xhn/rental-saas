import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { RoomsService } from './rooms.service';

class CreateRoomDto {
  @IsString()
  buildingId!: string;

  @IsString()
  roomNo!: string;

  @IsNumber()
  @Min(0)
  baseRent!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  area?: number;
}

@Controller('rooms')
export class RoomsController {
  constructor(private readonly rooms: RoomsService) {}

  @Post()
  create(@Body() dto: CreateRoomDto) {
    return this.rooms.create(dto);
  }

  @Get()
  findAll() {
    return this.rooms.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rooms.findOne(id);
  }
}
