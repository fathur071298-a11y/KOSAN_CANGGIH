import { IsString, IsOptional, IsEmail, IsDateString } from 'class-validator';

export class CreateResidentDto {
  @IsString()
  fullName: string;

  @IsOptional()
  @IsString()
  nik?: string;

  @IsString()
  phone: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  ktpPhoto?: string;

  @IsOptional()
  @IsString()
  emergencyContact?: string;

  @IsOptional()
  @IsString()
  emergencyPhone?: string;

  @IsDateString()
  checkInDate: string;

  @IsOptional()
  @IsDateString()
  checkOutDate?: string;

  @IsString()
  roomId: string;
}
