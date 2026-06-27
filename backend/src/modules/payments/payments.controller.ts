import {
  Controller, Get, Post, Param, Body, Query,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { CreateSnapTransactionDto } from './dto/create-snap-transaction.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';
import { PaymentStatus, PaymentMethod } from '../../common/enums';;

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @Roles('OWNER', 'STAFF')
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: PaymentStatus,
    @Query('method') method?: PaymentMethod,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const result = await this.paymentsService.findAll(user.tenantId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      status,
      method,
      startDate,
      endDate,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Get(':id')
  @Roles('OWNER', 'STAFF')
  async findById(@Param('id') id: string) {
    const data = await this.paymentsService.findById(id);
    return successResponse(data);
  }

  @Post()
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreatePaymentDto, @CurrentUser() user: any) {
    const data = await this.paymentsService.create(dto, user.tenantId);
    return successResponse(data, 'Payment recorded successfully');
  }

  @Post('midtrans/snap')
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async createSnapTransaction(
    @Body() dto: CreateSnapTransactionDto,
    @CurrentUser() user: any,
  ) {
    const data = await this.paymentsService.createSnapTransaction(dto, user.tenantId);
    return successResponse(data, 'Snap transaction created');
  }

  @Public()
  @Post('midtrans/webhook')
  @HttpCode(HttpStatus.OK)
  async midtransWebhook(@Body() notification: any) {
    const data = await this.paymentsService.processMidtransWebhook(notification);
    return successResponse(data, 'Webhook processed');
  }

  @Post(':id/refund')
  @Roles('OWNER', 'STAFF')
  async refund(
    @Param('id') id: string,
    @Body() body: { reason?: string },
  ) {
    const data = await this.paymentsService.requestRefund(id, body.reason);
    return successResponse(data, 'Refund processed');
  }
}
