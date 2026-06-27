import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
}

function subMonths(d: Date, n: number) {
  const r = new Date(d);
  r.setMonth(r.getMonth() - n);
  return r;
}

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(tenantId: string) {
    const now = new Date();
    const startOfMonthDate = startOfMonth(now);
    const endOfMonthDate = endOfMonth(now);

    const [
      totalProperties,
      totalRooms,
      occupiedRooms,
      availableRooms,
      monthlyRevenue,
      pendingPayments,
      todayBookings,
      activeResidents,
    ] = await Promise.all([
      this.prisma.property.count({ where: { ...(tenantId ? { tenantId } : {}), status: true } }),
      this.prisma.room.count({ where: { ...(tenantId ? { property: { tenantId } } : {}) } }),
      this.prisma.room.count({ where: { ...(tenantId ? { property: { tenantId } } : {}), status: 'OCCUPIED' } }),
      this.prisma.room.count({ where: { ...(tenantId ? { property: { tenantId } } : {}), status: 'AVAILABLE' } }),
      this.prisma.payment.aggregate({
        where: { ...(tenantId ? { tenantId } : {}), status: 'PAID', paidAt: { gte: startOfMonthDate, lte: endOfMonthDate } },
        _sum: { amount: true },
      }),
      this.prisma.invoice.count({ where: { ...(tenantId ? { tenantId } : {}), status: { in: ['PENDING', 'OVERDUE'] } } }),
      this.prisma.booking.count({ where: { ...(tenantId ? { tenantId } : {}), status: 'APPROVED', checkInDate: { gte: startOfMonthDate, lte: endOfMonthDate } } }),
      this.prisma.resident.count({ where: { ...(tenantId ? { tenantId } : {}), status: true } }),
    ]);

    return {
      totalProperties,
      totalRooms,
      occupiedRooms,
      availableRooms,
      occupancyRate: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
      monthlyRevenue: monthlyRevenue._sum.amount || 0,
      pendingPayments,
      todayBookings,
      activeResidents,
    };
  }

  async getMonthlyRevenue(tenantId: string, months: number = 12) {
    const data: { month: number; year: number; revenue: number }[] = [];
    for (let i = months - 1; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const start = startOfMonth(date);
      const end = endOfMonth(date);

      const result = await this.prisma.payment.aggregate({
        where: { ...(tenantId ? { tenantId } : {}), status: 'PAID', paidAt: { gte: start, lte: end } },
        _sum: { amount: true },
      });

      data.push({
        month: start.getMonth() + 1,
        year: start.getFullYear(),
        revenue: Number(result._sum.amount) || 0,
      });
    }
    return data;
  }

  async getUpcomingBookings(tenantId: string) {
    return this.prisma.booking.findMany({
      where: { ...(tenantId ? { tenantId } : {}), status: 'APPROVED', checkInDate: { gte: new Date() } },
      include: { room: true, resident: true },
      orderBy: { checkInDate: 'asc' },
      take: 10,
    });
  }

  async getOverdueInvoices(tenantId: string) {
    return this.prisma.invoice.findMany({
      where: { ...(tenantId ? { tenantId } : {}), status: 'OVERDUE' },
      include: { resident: true },
      orderBy: { dueDate: 'asc' },
      take: 10,
    });
  }

  async getOccupancyData(tenantId: string) {
    const rooms = await this.prisma.room.findMany({
      where: { ...(tenantId ? { property: { tenantId } } : {}) },
      select: { status: true },
    });

    const total = rooms.length;
    const occupied = rooms.filter(r => r.status === 'OCCUPIED').length;
    const available = rooms.filter(r => r.status === 'AVAILABLE').length;
    const booked = rooms.filter(r => r.status === 'BOOKED').length;
    const maintenance = rooms.filter(r => r.status === 'MAINTENANCE').length;

    return { total, occupied, available, booked, maintenance };
  }
}
