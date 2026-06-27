import { IsString, IsNumber, IsDateString, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class InvoiceItemDto {
  @IsString()
  name: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  type?: string;
}

export class CreateInvoiceDto {
  @IsNumber()
  amount: number;

  @IsDateString()
  dueDate: string;

  @IsNumber()
  month: number;

  @IsNumber()
  year: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  residentId: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items?: InvoiceItemDto[];
}
