import {
  Controller, Get, Post, Put, Delete, Param, Body, Query,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { ResidentsService } from './residents.service';
import { CreateResidentDto } from './dto/create-resident.dto';
import { UpdateResidentDto } from './dto/update-resident.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';

@Controller('residents')
export class ResidentsController {
  constructor(private readonly residentsService: ResidentsService) {}

  @Get()
  @Roles('OWNER', 'STAFF')
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
    @Query('roomId') roomId?: string,
    @Query('search') search?: string,
  ) {
    const result = await this.residentsService.findAll(user.tenantId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      status: status !== undefined ? status === 'true' : undefined,
      roomId,
      search,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Get(':id')
  @Roles('OWNER', 'STAFF')
  async findById(@Param('id') id: string) {
    const data = await this.residentsService.findById(id);
    return successResponse(data);
  }

  @Post()
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateResidentDto, @CurrentUser() user: any) {
    const data = await this.residentsService.create(dto, user.tenantId);
    return successResponse(data, 'Resident created successfully');
  }

  @Put(':id')
  @Roles('OWNER', 'STAFF')
  async update(@Param('id') id: string, @Body() dto: UpdateResidentDto) {
    const data = await this.residentsService.update(id, dto);
    return successResponse(data, 'Resident updated successfully');
  }

  @Delete(':id')
  @Roles('OWNER')
  async remove(@Param('id') id: string) {
    await this.residentsService.remove(id);
    return successResponse(null, 'Resident deleted successfully');
  }
}
