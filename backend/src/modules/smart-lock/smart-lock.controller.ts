import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { SmartLockService } from './smart-lock.service';

@Controller('smart-locks')
export class SmartLockController {
  constructor(private readonly smartLockService: SmartLockService) {}

  @Get()
  async listLocks() {
    return this.smartLockService.listLocks();
  }

  @Post()
  async registerLock(@Body() body: { name: string; deviceId: string; brand?: string; roomId?: string; tenantId: string }) {
    return this.smartLockService.registerLock(body);
  }

  @Put(':id')
  async updateLock(@Param('id') id: string, @Body() body: any) {
    return this.smartLockService.updateLock(id, body);
  }

  @Delete(':id')
  async removeLock(@Param('id') id: string) {
    return this.smartLockService.removeLock(id);
  }

  @Post(':id/generate-pin')
  async generatePin(
    @Param('id') id: string,
    @Body() body: { residentId: string; startDate: string; endDate: string },
  ) {
    return this.smartLockService.generatePin(id, body.residentId, new Date(body.startDate), new Date(body.endDate));
  }

  @Post(':id/revoke-pin')
  async revokePin(@Param('id') id: string, @Body() body: { codeId: string }) {
    return this.smartLockService.revokePin(id, body.codeId);
  }

  @Get(':id/access-codes')
  async listAccessCodes(@Param('id') id: string) {
    return this.smartLockService.listAccessCodes(id);
  }
}
