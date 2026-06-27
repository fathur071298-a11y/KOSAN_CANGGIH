import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { ApproveBookingDto, CancelBookingDto } from './dto/update-booking-status.dto';
import { Prisma } from '@prisma/client';
import { BookingStatus, RoomStatus } from '../../common/enums';;
import * as crypto from 'crypto';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('whatsapp') private readonly whatsappQueue: Queue,
  ) {}

  async findAll(tenantId: string, filters: {
    page?: number;
    limit?: number;
    status?: BookingStatus;
    startDate?: string;
    endDate?: string;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = {};
    if (tenantId) where.tenantId = tenantId;

    if (filters.status) where.status = filters.status;
    if (filters.startDate || filters.endDate) {
      where.checkInDate = {};
      if (filters.startDate) where.checkInDate.gte = new Date(filters.startDate);
      if (filters.endDate) where.checkInDate.lte = new Date(filters.endDate);
    }
    if (filters.search) {
      where.OR = [
        { bookingCode: { contains: filters.search } },
        { guestName: { contains: filters.search } },
        { guestPhone: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        skip,
        take: limit,
        include: {
          room: {
            select: { id: true, roomNumber: true, price: true, property: { select: { name: true, city: true } } },
          },
          resident: { select: { id: true, fullName: true, phone: true } },
          payments: { select: { id: true, amount: true, status: true, method: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        room: { include: { property: true, images: { take: 1 } } },
        resident: true,
        payments: true,
      },
    });

    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async create(dto: CreateBookingDto) {
    const room = await this.prisma.room.findUnique({
      where: { id: dto.roomId },
      include: { property: { select: { id: true, tenantId: true, name: true } } },
    });
    if (!room) throw new NotFoundException('Room not found');
    if (room.status !== RoomStatus.AVAILABLE) throw new BadRequestException('Room is not available');

    const bookingCode = await this.generateBookingCode(room.property.tenantId);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const duration = dto.duration || 1;
    const totalAmount = Number(room.price) * duration;
    const dpAmount = totalAmount * 0.3;

    const booking = await this.prisma.booking.create({
      data: {
        bookingCode,
        status: BookingStatus.PENDING,
        checkInDate: new Date(dto.checkInDate),
        checkOutDate: dto.checkOutDate ? new Date(dto.checkOutDate) : null,
        duration,
        totalAmount,
        depositAmount: Number(room.deposit),
        dpAmount,
        notes: dto.notes,
        expiresAt,
        guestName: dto.guestName,
        guestPhone: dto.guestPhone,
        guestEmail: dto.guestEmail,
        guestNik: dto.guestNik,
        roomId: dto.roomId,
        propertyId: room.propertyId,
        tenantId: room.property.tenantId,
      },
      include: {
        room: { include: { property: true } },
      },
    });

    await this.prisma.room.update({
      where: { id: dto.roomId },
      data: { status: RoomStatus.BOOKED },
    });

    try {
      await this.whatsappQueue.add('send-booking-notification', {
        phone: dto.guestPhone,
        name: dto.guestName,
        bookingCode,
        propertyName: room.property.name,
        roomNumber: room.roomNumber,
        totalAmount,
        dpAmount,
        expiresAt,
      });
    } catch (error) {
      this.logger.error('Failed to send WhatsApp notification', error);
    }

    return booking;
  }

  async approve(id: string, dto: ApproveBookingDto, userId?: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { room: { include: { property: true } } },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== BookingStatus.PENDING) throw new BadRequestException('Booking is not pending');

    let residentId = booking.residentId;

    if (!residentId) {
      let resident = await this.prisma.resident.findFirst({
        where: { phone: booking.guestPhone!, tenantId: booking.tenantId },
      });

      if (!resident) {
        resident = await this.prisma.resident.create({
          data: {
            fullName: booking.guestName!,
            nik: booking.guestNik,
            phone: booking.guestPhone!,
            email: booking.guestEmail,
            checkInDate: booking.checkInDate,
            roomId: booking.roomId,
            tenantId: booking.tenantId,
          },
        });
      }

      residentId = resident.id;
    }

    const contractCount = await this.prisma.contract.count({ where: { tenantId: booking.tenantId } });
    const contractNumber = `CNT-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(contractCount + 1).padStart(5, '0')}`;

    await this.prisma.contract.create({
      data: {
        contractNumber,
        startDate: booking.checkInDate,
        endDate: booking.checkOutDate || new Date(booking.checkInDate.getTime() + 30 * 24 * 60 * 60 * 1000),
        monthlyRent: booking.totalAmount,
        depositAmount: booking.depositAmount,
        residentId,
        roomId: booking.roomId,
        tenantId: booking.tenantId,
      },
    });

    await this.prisma.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.OCCUPIED },
    });

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.APPROVED,
        residentId,
        approvedAt: new Date(),
        ...(dto.notes && { notes: dto.notes }),
      },
      include: {
        room: { include: { property: true } },
        resident: true,
      },
    });
  }

  async cancel(id: string, dto: CancelBookingDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { room: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === BookingStatus.CANCELLED || booking.status === BookingStatus.CHECKED_OUT) {
      throw new BadRequestException('Booking cannot be cancelled');
    }

    const validStatuses: string[] = [BookingStatus.PENDING, BookingStatus.APPROVED];
    if (!validStatuses.includes(booking.status)) {
      throw new BadRequestException('Booking cannot be cancelled');
    }

    await this.prisma.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.AVAILABLE },
    });

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
        cancellationReason: dto.reason || null,
      },
    });
  }

  async checkIn(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { room: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== BookingStatus.APPROVED) {
      throw new BadRequestException('Booking must be approved first');
    }

    await this.prisma.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.OCCUPIED },
    });

    const pinCode = crypto.randomInt(100000, 999999).toString();

    try {
      await this.whatsappQueue.add('send-checkin-notification', {
        phone: booking.guestPhone,
        name: booking.guestName,
        pinCode,
        roomNumber: booking.room.roomNumber,
      });
    } catch (error) {
      this.logger.error('Failed to send check-in notification', error);
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CHECKED_IN,
        ...(pinCode && { checkInPin: pinCode }),
      },
      include: { room: { include: { property: true } } },
    });
  }

  async checkOut(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { room: { include: { property: true } } },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== BookingStatus.CHECKED_IN) {
      throw new BadRequestException('Booking must be checked in first');
    }

    await this.prisma.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.AVAILABLE },
    });

    if (booking.residentId) {
      await this.prisma.resident.update({
        where: { id: booking.residentId },
        data: { status: false, checkOutDate: new Date() },
      });
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CHECKED_OUT },
    });
  }

  private async generateBookingCode(tenantId: string): Promise<string> {
    const count = await this.prisma.booking.count({ where: { ...(tenantId ? { tenantId } : {}) } });
    const date = new Date();
    const yymm = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}`;
    return `BK-${yymm}-${String(count + 1).padStart(6, '0')}`;
  }
}
