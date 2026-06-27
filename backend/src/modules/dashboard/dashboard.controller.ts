import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { successResponse } from '../../common/utils/response.util';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  async getStats(@Query('tenantId') tenantId: string) {
    const data = await this.dashboardService.getStats(tenantId);
    return successResponse(data);
  }

  @Get('revenue/monthly')
  async getMonthlyRevenue(
    @Query('tenantId') tenantId: string,
    @Query('months') months?: string,
  ) {
    const data = await this.dashboardService.getMonthlyRevenue(tenantId, months ? parseInt(months, 10) : undefined);
    return successResponse(data);
  }

  @Get('bookings/upcoming')
  async getUpcomingBookings(@Query('tenantId') tenantId: string) {
    const data = await this.dashboardService.getUpcomingBookings(tenantId);
    return successResponse(data);
  }

  @Get('invoices/overdue')
  async getOverdueInvoices(@Query('tenantId') tenantId: string) {
    const data = await this.dashboardService.getOverdueInvoices(tenantId);
    return successResponse(data);
  }

  @Get('occupancy')
  async getOccupancy(@Query('tenantId') tenantId: string) {
    const data = await this.dashboardService.getOccupancyData(tenantId);
    return successResponse(data);
  }
}
