import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards,
  HttpCode, HttpStatus, UseInterceptors, UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Public()
  @Get()
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('city') city?: string,
    @Query('status') status?: string,
  ) {
    const result = await this.propertiesService.findAll(undefined, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      search,
      city,
      status: status !== undefined ? status === 'true' : true,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Public()
  @Get(':id')
  async findById(@Param('id') id: string) {
    const data = await this.propertiesService.findById(id);
    return successResponse(data);
  }

  @Post()
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreatePropertyDto,
    @CurrentUser() user: any,
  ) {
    const data = await this.propertiesService.create(dto, user.tenantId);
    return successResponse(data, 'Property created successfully');
  }

  @Put(':id')
  @Roles('OWNER', 'STAFF')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePropertyDto,
  ) {
    const data = await this.propertiesService.update(id, dto);
    return successResponse(data, 'Property updated successfully');
  }

  @Delete(':id')
  @Roles('OWNER')
  async remove(@Param('id') id: string) {
    await this.propertiesService.remove(id);
    return successResponse(null, 'Property deleted successfully');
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
    const data = await this.propertiesService.addImage(id, url, isPrimary === 'true');
    return successResponse(data, 'Image uploaded successfully');
  }

  @Delete(':id/images/:imageId')
  @Roles('OWNER', 'STAFF')
  async removeImage(@Param('imageId') imageId: string) {
    await this.propertiesService.removeImage(imageId);
    return successResponse(null, 'Image removed successfully');
  }
}
