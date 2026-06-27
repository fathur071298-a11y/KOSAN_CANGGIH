import {
  Controller, Get, Post, Put, Delete, Patch, Param, Body, Query,
  HttpCode, HttpStatus, UseInterceptors, UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';
import { RoomStatus } from '../../common/enums';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Get()
  @Roles('OWNER', 'STAFF')
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('propertyId') propertyId?: string,
    @Query('status') status?: RoomStatus,
    @Query('search') search?: string,
  ) {
    const result = await this.roomsService.findAll(user.tenantId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      propertyId,
      status,
      search,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Public()
  @Get('public')
  async findPublic(
    @Query('propertyId') propertyId: string,
    @Query('status') status?: RoomStatus,
  ) {
    const data = await this.roomsService.findPublicByProperty(propertyId, status);
    return successResponse(data);
  }

  @Get(':id')
  @Roles('OWNER', 'STAFF')
  async findById(@Param('id') id: string) {
    const data = await this.roomsService.findById(id);
    return successResponse(data);
  }

  @Post()
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateRoomDto, @CurrentUser() user: any) {
    const data = await this.roomsService.create(dto, user.tenantId);
    return successResponse(data, 'Room created successfully');
  }

  @Put(':id')
  @Roles('OWNER', 'STAFF')
  async update(@Param('id') id: string, @Body() dto: UpdateRoomDto) {
    const data = await this.roomsService.update(id, dto);
    return successResponse(data, 'Room updated successfully');
  }

  @Delete(':id')
  @Roles('OWNER', 'STAFF')
  async remove(@Param('id') id: string) {
    await this.roomsService.remove(id);
    return successResponse(null, 'Room deleted successfully');
  }

  @Post(':id/images')
  @Roles('OWNER', 'STAFF')
  @UseInterceptors(FileInterceptor('image'))
  @HttpCode(HttpStatus.CREATED)
  async uploadImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('primary') isPrimary?: string,
  ) {
    const url = file ? `/uploads/${file.filename}` : '';
    const data = await this.roomsService.addImage(id, url, isPrimary === 'true');
    return successResponse(data, 'Image uploaded successfully');
  }

  @Patch(':id/status')
  @Roles('OWNER', 'STAFF')
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateRoomStatusDto) {
    const data = await this.roomsService.updateStatus(id, dto);
    return successResponse(data, 'Room status updated successfully');
  }
}
