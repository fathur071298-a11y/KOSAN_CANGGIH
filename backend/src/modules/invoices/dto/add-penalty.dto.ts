import { IsNumber } from 'class-validator';

export class AddPenaltyDto {
  @IsNumber()
  amount: number;
}
