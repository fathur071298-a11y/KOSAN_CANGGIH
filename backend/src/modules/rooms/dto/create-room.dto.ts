import { IsString, IsNumber, IsOptional, IsArray, IsEnum } from 'class-validator';
import { RoomStatus } from '../../../common/enums';;

export class CreateRoomDto {
  @IsString()
  roomNumber: string;

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  deposit?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  facilities?: string[];

  @IsOptional()
  @IsNumber()
  size?: number;

  @IsOptional()
  @IsNumber()
  floor?: number;

  @IsOptional()
  @IsEnum(RoomStatus)
  status?: RoomStatus;

  @IsString()
  propertyId: string;
}
