import { IsEnum } from 'class-validator';
import { InvoiceStatus } from '../../../common/enums';;

export class UpdateInvoiceStatusDto {
  @IsEnum(InvoiceStatus)
  status: InvoiceStatus;
}
