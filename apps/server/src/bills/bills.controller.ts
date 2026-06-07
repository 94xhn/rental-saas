import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { BillsService } from './bills.service';

class PayBillDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsIn(['WECHAT_PAY', 'CASH'])
  method?: 'WECHAT_PAY' | 'CASH';

  @IsOptional()
  @IsString()
  wxTransactionId?: string;
}

@Controller('bills')
export class BillsController {
  constructor(private readonly bills: BillsService) {}

  @Get()
  findByLease(@Query('leaseId') leaseId: string) {
    return this.bills.findByLease(leaseId);
  }

  @Post(':id/pay')
  pay(@Param('id') id: string, @Body() dto: PayBillDto) {
    return this.bills.pay(id, dto);
  }
}
