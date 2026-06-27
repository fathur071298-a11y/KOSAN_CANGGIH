import {
  Controller, Get, Post, Patch, Delete, Param, Body, Query,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceStatusDto } from './dto/update-invoice-status.dto';
import { AddPenaltyDto } from './dto/add-penalty.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';
import { InvoiceStatus } from '../../common/enums';;

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  @Roles('OWNER', 'STAFF')
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: InvoiceStatus,
    @Query('month') month?: number,
    @Query('year') year?: number,
    @Query('residentId') residentId?: string,
    @Query('search') search?: string,
  ) {
    const result = await this.invoicesService.findAll(user.tenantId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      status,
      month: month ? Number(month) : undefined,
      year: year ? Number(year) : undefined,
      residentId,
      search,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Get(':id')
  @Roles('OWNER', 'STAFF')
  async findById(@Param('id') id: string) {
    const data = await this.invoicesService.findById(id);
    return successResponse(data);
  }

  @Post()
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateInvoiceDto, @CurrentUser() user: any) {
    const data = await this.invoicesService.create(dto, user.tenantId);
    return successResponse(data, 'Invoice created successfully');
  }

  @Post(':id/items')
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async addItem(
    @Param('id') id: string,
    @Body() dto: { name: string; amount: number; type?: string },
  ) {
    const data = await this.invoicesService.addItem(id, dto);
    return successResponse(data, 'Item added successfully');
  }

  @Patch(':id/status')
  @Roles('OWNER', 'STAFF')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateInvoiceStatusDto,
  ) {
    const data = await this.invoicesService.updateStatus(id, dto.status);
    return successResponse(data, 'Invoice status updated');
  }

  @Patch(':id/penalty')
  @Roles('OWNER', 'STAFF')
  async addPenalty(
    @Param('id') id: string,
    @Body() dto: AddPenaltyDto,
  ) {
    const data = await this.invoicesService.addPenalty(id, dto.amount);
    return successResponse(data, 'Penalty added successfully');
  }

  @Delete(':id')
  @Roles('OWNER', 'STAFF')
  async remove(@Param('id') id: string) {
    await this.invoicesService.remove(id);
    return successResponse(null, 'Invoice deleted successfully');
  }
}
