import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class WhatsappService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('whatsapp') private whatsappQueue: Queue,
  ) {}

  async listDevices() {
    return this.prisma.whatsappDevice.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async registerDevice(data: { name: string; phoneNumber: string; tenantId: string }) {
    return this.prisma.whatsappDevice.create({
      data: { ...data, isConnected: false },
    });
  }

  async removeDevice(id: string) {
    return this.prisma.whatsappDevice.delete({ where: { id } });
  }

  async connectDevice(id: string) {
    const qrCode = await this.generateQR();
    await this.prisma.whatsappDevice.update({
      where: { id },
      data: { isConnected: true, qrCode },
    });
    return { qrCode };
  }

  async disconnectDevice(id: string) {
    await this.prisma.whatsappDevice.update({
      where: { id },
      data: { isConnected: false, qrCode: null },
    });
    return { success: true };
  }

  async generateQR(): Promise<string> {
    return `qr-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }

  async sendMessage(to: string, content: string, options?: { deviceId?: string }) {
    await this.whatsappQueue.add('send-message', { to, content, deviceId: options?.deviceId });
    return { queued: true };
  }

  async sendTemplate(deviceId: string, templateName: string, variables: Record<string, string>, to: string) {
    await this.whatsappQueue.add('send-template', { deviceId, templateName, variables, to });
    return { queued: true };
  }

  async broadcast(tenantId: string, content: string) {
    await this.whatsappQueue.add('broadcast', { tenantId, content });
    return { queued: true };
  }
}
