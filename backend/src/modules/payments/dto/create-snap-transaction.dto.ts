import { IsString, IsNumber, IsOptional, IsUUID } from 'class-validator';

export class CreateSnapTransactionDto {
  @IsUUID()
  paymentId: string;

  @IsString()
  customerName: string;

  @IsOptional()
  @IsString()
  customerEmail?: string;

  @IsString()
  customerPhone: string;
}
