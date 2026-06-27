import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateResidentDto } from './dto/create-resident.dto';
import { UpdateResidentDto } from './dto/update-resident.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ResidentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, filters: {
    page?: number;
    limit?: number;
    status?: boolean;
    roomId?: string;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ResidentWhereInput = {};
    if (tenantId) where.tenantId = tenantId;

    if (filters.status !== undefined) where.status = filters.status;
    if (filters.roomId) where.roomId = filters.roomId;
    if (filters.search) {
      where.OR = [
        { fullName: { contains: filters.search } },
        { phone: { contains: filters.search } },
        { nik: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.resident.findMany({
        where,
        skip,
        take: limit,
        include: {
          room: {
            select: { id: true, roomNumber: true, price: true, property: { select: { name: true } } },
          },
          _count: { select: { contracts: true, invoices: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.resident.count({ where }),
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
    const resident = await this.prisma.resident.findUnique({
      where: { id },
      include: {
        room: {
          include: { property: true },
        },
        contracts: { orderBy: { createdAt: 'desc' } },
        invoices: { orderBy: { createdAt: 'desc' }, take: 12 },
        payments: { orderBy: { createdAt: 'desc' }, take: 12 },
      },
    });

    if (!resident) throw new NotFoundException('Resident not found');
    return resident;
  }

  async create(dto: CreateResidentDto, tenantId: string) {
    const room = await this.prisma.room.findFirst({
      where: { id: dto.roomId, ...(tenantId ? { property: { tenantId } } : {}) },
    });
    if (!room) throw new BadRequestException('Room not found or not yours');

    const residentCode = await this.generateResidentCode(tenantId);

    return this.prisma.resident.create({
      data: {
        fullName: dto.fullName,
        nik: dto.nik,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        ktpPhoto: dto.ktpPhoto,
        emergencyContact: dto.emergencyContact,
        emergencyPhone: dto.emergencyPhone,
        checkInDate: new Date(dto.checkInDate),
        checkOutDate: dto.checkOutDate ? new Date(dto.checkOutDate) : null,
        roomId: dto.roomId,
        tenantId,
      },
      include: { room: { include: { property: true } } },
    });
  }

  async update(id: string, dto: UpdateResidentDto) {
    const resident = await this.prisma.resident.findUnique({ where: { id } });
    if (!resident) throw new NotFoundException('Resident not found');

    const data: any = { ...dto };
    if (dto.checkInDate) data.checkInDate = new Date(dto.checkInDate);
    if (dto.checkOutDate) data.checkOutDate = new Date(dto.checkOutDate);

    return this.prisma.resident.update({
      where: { id },
      data,
      include: { room: { include: { property: true } } },
    });
  }

  async remove(id: string) {
    const resident = await this.prisma.resident.findUnique({ where: { id } });
    if (!resident) throw new NotFoundException('Resident not found');

    return this.prisma.resident.update({
      where: { id },
      data: { status: false },
    });
  }

  private async generateResidentCode(tenantId: string): Promise<string> {
    const count = await this.prisma.resident.count({ where: { ...(tenantId ? { tenantId } : {}) } });
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    return `RES-${year}${month}-${String(count + 1).padStart(5, '0')}`;
  }
}
