import { IsString, IsDateString, IsNumber, IsOptional, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  roomId: string;

  @IsDateString()
  checkInDate: string;

  @IsOptional()
  @IsDateString()
  checkOutDate?: string;

  @IsOptional()
  @IsNumber()
  duration?: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsString()
  guestName: string;

  @IsString()
  guestPhone: string;

  @IsOptional()
  @IsString()
  guestEmail?: string;

  @IsOptional()
  @IsString()
  guestNik?: string;
}
