import { IsOptional, IsString } from 'class-validator';

export class ApproveBookingDto {
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CancelBookingDto {
  @IsOptional()
  @IsString()
  reason?: string;
}
