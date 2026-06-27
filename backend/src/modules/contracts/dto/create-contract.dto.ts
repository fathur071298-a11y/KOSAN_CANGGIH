import { IsString, IsDateString, IsNumber, IsOptional } from 'class-validator';

export class CreateContractDto {
  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsNumber()
  monthlyRent: number;

  @IsOptional()
  @IsNumber()
  depositAmount?: number;

  @IsOptional()
  @IsString()
  terms?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsString()
  residentId: string;

  @IsString()
  roomId: string;
}
