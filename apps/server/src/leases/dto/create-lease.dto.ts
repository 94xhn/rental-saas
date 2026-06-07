import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import type {
  BillingDayMode,
  PaymentCycle,
} from '@rental-saas/bill-engine';

export class CreateLeaseDto {
  @IsString()
  roomId!: string;

  @IsString()
  tenantId!: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsNumber()
  @Min(0)
  monthlyRent!: number;

  @IsNumber()
  @Min(0)
  deposit!: number;

  @IsOptional()
  @IsIn(['MONTHLY', 'QUARTERLY', 'HALF_YEAR', 'YEARLY'])
  paymentCycle?: PaymentCycle;

  @IsOptional()
  @IsIn(['LEASE_START', 'MONTH_FIRST'])
  billingDayMode?: BillingDayMode;

  @IsOptional()
  @IsNumber()
  @Min(0)
  lateFeeRatePerDay?: number;
}
