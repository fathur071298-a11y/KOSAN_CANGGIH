import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(private prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async expireBookings() {
    const expiredBookings = await this.prisma.booking.updateMany({
      where: {
        status: 'PENDING',
        expiresAt: { lte: new Date() },
      },
      data: { status: 'EXPIRED' },
    });
    if (expiredBookings.count > 0) {
      this.logger.log(`Expired ${expiredBookings.count} bookings`);

      const expired = await this.prisma.booking.findMany({
        where: {
          status: 'EXPIRED',
          expiresAt: { lte: new Date() },
        },
        select: { roomId: true },
      });

      const roomIds = [...new Set(expired.map((b) => b.roomId))];
      for (const roomId of roomIds) {
        const hasActiveBooking = await this.prisma.booking.findFirst({
          where: {
            roomId,
            status: { in: ['APPROVED', 'CHECKED_IN'] },
          },
        });
        if (!hasActiveBooking) {
          await this.prisma.room.update({
            where: { id: roomId },
            data: { status: 'AVAILABLE' },
          });
        }
      }
    }
  }

  @Cron('0 0 * * *')
  async generateMonthlyInvoices() {
    this.logger.log('Generating monthly invoices...');

    const residents = await this.prisma.resident.findMany({
      where: { status: true },
      include: {
        room: true,
        tenant: true,
        contracts: {
          where: { status: 'ACTIVE' },
          take: 1,
        },
      },
    });

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    for (const resident of residents) {
      const contract = resident.contracts[0];
      if (!contract) continue;

      const existingInvoice = await this.prisma.invoice.findFirst({
        where: {
          residentId: resident.id,
          month,
          year,
        },
      });

      if (existingInvoice) continue;

      const count = await this.prisma.invoice.count({
        where: { tenantId: resident.tenantId },
      });
      const invoiceNumber = `INV-${year}${month.toString().padStart(2, '0')}-${(count + 1).toString().padStart(5, '0')}`;

      await this.prisma.invoice.create({
        data: {
          invoiceNumber,
          amount: contract.monthlyRent,
          dueDate: new Date(year, month, 10),
          month,
          year,
          status: 'PENDING',
          description: `Sewa bulan ${month}/${year}`,
          residentId: resident.id,
          contractId: contract.id,
          tenantId: resident.tenantId,
        },
      });
    }
  }

  @Cron('0 8 * * *')
  async checkOverdueInvoices() {
    const overdueInvoices = await this.prisma.invoice.updateMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: new Date() },
      },
      data: { status: 'OVERDUE' },
    });
    if (overdueInvoices.count > 0) {
      this.logger.log(`Marked ${overdueInvoices.count} invoices as overdue`);
    }
  }
}
