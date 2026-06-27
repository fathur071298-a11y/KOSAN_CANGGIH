import {
  Controller, Get, Post, Put, Delete, Param, Body, Query,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  @Roles('OWNER', 'STAFF')
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('search') search?: string,
  ) {
    const result = await this.expensesService.findAll(user.tenantId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      category,
      startDate,
      endDate,
      search,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Get(':id')
  @Roles('OWNER', 'STAFF')
  async findById(@Param('id') id: string) {
    const data = await this.expensesService.findById(id);
    return successResponse(data);
  }

  @Post()
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateExpenseDto, @CurrentUser() user: any) {
    const data = await this.expensesService.create(dto, user.tenantId);
    return successResponse(data, 'Expense created successfully');
  }

  @Put(':id')
  @Roles('OWNER', 'STAFF')
  async update(@Param('id') id: string, @Body() dto: UpdateExpenseDto) {
    const data = await this.expensesService.update(id, dto);
    return successResponse(data, 'Expense updated successfully');
  }

  @Delete(':id')
  @Roles('OWNER', 'STAFF')
  async remove(@Param('id') id: string) {
    await this.expensesService.remove(id);
    return successResponse(null, 'Expense deleted successfully');
  }
}
