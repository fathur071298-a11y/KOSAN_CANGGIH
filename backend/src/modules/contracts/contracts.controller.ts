import {
  Controller, Get, Post, Put, Patch, Param, Body, Query, Res,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { successResponse } from '../../common/utils/response.util';
import { ContractStatus } from '../../common/enums';;

@Controller('contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Get()
  @Roles('OWNER', 'STAFF')
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ContractStatus,
    @Query('residentId') residentId?: string,
    @Query('roomId') roomId?: string,
    @Query('search') search?: string,
  ) {
    const result = await this.contractsService.findAll(user.tenantId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      status,
      residentId,
      roomId,
      search,
    });
    return successResponse(result.data, undefined, result.meta);
  }

  @Get(':id')
  @Roles('OWNER', 'STAFF')
  async findById(@Param('id') id: string) {
    const data = await this.contractsService.findById(id);
    return successResponse(data);
  }

  @Post()
  @Roles('OWNER', 'STAFF')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateContractDto, @CurrentUser() user: any) {
    const data = await this.contractsService.create(dto, user.tenantId);
    return successResponse(data, 'Contract created successfully');
  }

  @Put(':id')
  @Roles('OWNER', 'STAFF')
  async update(@Param('id') id: string, @Body() dto: UpdateContractDto) {
    const data = await this.contractsService.update(id, dto);
    return successResponse(data, 'Contract updated successfully');
  }

  @Patch(':id/sign-owner')
  @Roles('OWNER')
  async signByOwner(@Param('id') id: string, @CurrentUser('id') userId: string) {
    const data = await this.contractsService.signByOwner(id, userId);
    return successResponse(data, 'Contract signed by owner');
  }

  @Patch(':id/sign-tenant')
  @Roles('OWNER', 'STAFF')
  async signByTenant(@Param('id') id: string) {
    const data = await this.contractsService.signByTenant(id);
    return successResponse(data, 'Contract signed by tenant');
  }

  @Get(':id/pdf')
  async getPdf(@Param('id') id: string, @Res() res: Response) {
    const pdfBuffer = await this.contractsService.getPdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="contract-${id}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  }
}
