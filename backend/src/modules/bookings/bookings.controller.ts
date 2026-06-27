import {
  Controller, Get, Post, Patch, Param, Body, Query,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { ApproveBookingDto, CancelBookingDto } from './dto/update-booking-status.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';
import { BookingStatus } from '../../common/enums';;

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  @Roles('OWNER', 'STAFF')
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: BookingStatus,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('search') search?: string,
  ) {
    const result = await this.bookingsService.findAll(user.tenantId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      status,
      startDate,
      endDate,
      search,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Get(':id')
  @Roles('OWNER', 'STAFF')
  async findById(@Param('id') id: string) {
    const data = await this.bookingsService.findById(id);
    return successResponse(data);
  }

  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateBookingDto) {
    const data = await this.bookingsService.create(dto);
    return successResponse(data, 'Booking created successfully');
  }

  @Patch(':id/approve')
  @Roles('OWNER', 'STAFF')
  async approve(
    @Param('id') id: string,
    @Body() dto: ApproveBookingDto,
    @CurrentUser('id') userId: string,
  ) {
    const data = await this.bookingsService.approve(id, dto, userId);
    return successResponse(data, 'Booking approved successfully');
  }

  @Patch(':id/cancel')
  async cancel(
    @Param('id') id: string,
    @Body() dto: CancelBookingDto,
  ) {
    const data = await this.bookingsService.cancel(id, dto);
    return successResponse(data, 'Booking cancelled successfully');
  }

  @Patch(':id/check-in')
  @Roles('OWNER', 'STAFF')
  async checkIn(@Param('id') id: string) {
    const data = await this.bookingsService.checkIn(id);
    return successResponse(data, 'Check-in successful');
  }

  @Patch(':id/check-out')
  @Roles('OWNER', 'STAFF')
  async checkOut(@Param('id') id: string) {
    const data = await this.bookingsService.checkOut(id);
    return successResponse(data, 'Check-out successful');
  }
}
