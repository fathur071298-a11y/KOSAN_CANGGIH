import { Controller, Get, Post, Delete, Body, Param, Req } from '@nestjs/common';
import { Request } from 'express';
import { WhatsappService } from './whatsapp.service';

@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Get('devices')
  async listDevices() {
    return this.whatsappService.listDevices();
  }

  @Post('devices')
  async registerDevice(@Body() body: { name: string; phoneNumber: string; tenantId: string }) {
    return this.whatsappService.registerDevice(body);
  }

  @Delete('devices/:id')
  async removeDevice(@Param('id') id: string) {
    return this.whatsappService.removeDevice(id);
  }

  @Post('devices/:id/connect')
  async connectDevice(@Param('id') id: string) {
    return this.whatsappService.connectDevice(id);
  }

  @Post('devices/:id/disconnect')
  async disconnectDevice(@Param('id') id: string) {
    return this.whatsappService.disconnectDevice(id);
  }

  @Post('send')
  async sendMessage(@Body() body: { to: string; content: string; deviceId?: string }) {
    return this.whatsappService.sendMessage(body.to, body.content, { deviceId: body.deviceId });
  }

  @Post('broadcast')
  async broadcast(@Body() body: { tenantId: string; content: string }) {
    return this.whatsappService.broadcast(body.tenantId, body.content);
  }
}
