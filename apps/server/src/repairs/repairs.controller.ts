import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { IsArray, IsIn, IsOptional, IsString } from 'class-validator';
import { RepairsService } from './repairs.service';

class CreateRepairDto {
  @IsString()
  roomId!: string;

  @IsString()
  tenantId!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  photos?: string[];
}

class UpdateStatusDto {
  @IsIn(['SUBMITTED', 'PROCESSING', 'DONE', 'CLOSED'])
  status!: 'SUBMITTED' | 'PROCESSING' | 'DONE' | 'CLOSED';
}

@Controller('repairs')
export class RepairsController {
  constructor(private readonly repairs: RepairsService) {}

  @Post()
  create(@Body() dto: CreateRepairDto) {
    return this.repairs.create(dto);
  }

  @Get()
  findAll(@Query('tenantId') tenantId?: string) {
    return this.repairs.findAll(tenantId);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.repairs.updateStatus(id, dto.status);
  }
}
