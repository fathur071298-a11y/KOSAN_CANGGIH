import { IsString, IsNumber, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaymentMethod } from '../../../common/enums';;

export class CreatePaymentDto {
  @IsNumber()
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  bookingId?: string;

  @IsOptional()
  @IsUUID()
  invoiceId?: string;

  @IsOptional()
  @IsUUID()
  residentId?: string;
}
