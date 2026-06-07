import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { LeasesService } from './leases.service';
import { CreateLeaseDto } from './dto/create-lease.dto';

@Controller('leases')
export class LeasesController {
  constructor(private readonly leases: LeasesService) {}

  @Post()
  create(@Body() dto: CreateLeaseDto) {
    return this.leases.create(dto);
  }

  @Get()
  findAll() {
    return this.leases.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leases.findOne(id);
  }

  /** 合同信息变更后重算账单（幂等，不会重复出账） */
  @Post(':id/regenerate-bills')
  regenerate(@Param('id') id: string) {
    return this.leases.regenerateBills(id);
  }
}
