import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class SmartLockService {
  constructor(private prisma: PrismaService) {}

  async listLocks() {
    return this.prisma.smartLock.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async registerLock(data: { name: string; deviceId: string; brand?: string; roomId?: string; tenantId: string; createdById?: string }) {
    return this.prisma.smartLock.create({
      data: { ...data, isConnected: false },
    });
  }

  async updateLock(id: string, data: any) {
    return this.prisma.smartLock.update({ where: { id }, data });
  }

  async removeLock(id: string) {
    return this.prisma.smartLock.delete({ where: { id } });
  }

  async generatePin(lockId: string, residentId: string, startDate: Date, endDate: Date) {
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    return this.prisma.accessCode.create({
      data: {
        lockId,
        residentId,
        code: `PIN-${Date.now()}`,
        pinCode: pin,
        startDate,
        endDate,
        isActive: true,
      },
    });
  }

  async revokePin(lockId: string, codeId: string) {
    return this.prisma.accessCode.update({
      where: { id: codeId, lockId },
      data: { isActive: false },
    });
  }

  async listAccessCodes(lockId: string) {
    return this.prisma.accessCode.findMany({
      where: { lockId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
