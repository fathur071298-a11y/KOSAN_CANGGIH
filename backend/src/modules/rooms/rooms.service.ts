import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto';
import { Prisma } from '@prisma/client';
import { RoomStatus } from '../../common/enums';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, filters: {
    page?: number;
    limit?: number;
    propertyId?: string;
    status?: RoomStatus;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.RoomWhereInput = {};
    if (tenantId) where.property = { tenantId };

    if (filters.propertyId) where.propertyId = filters.propertyId;
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { roomNumber: { contains: filters.search } },
        { property: { name: { contains: filters.search } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.room.findMany({
        where,
        skip,
        take: limit,
        include: {
          property: { select: { id: true, name: true, city: true } },
          images: { where: { isPrimary: true }, take: 1 },
          _count: { select: { residents: { where: { status: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.room.count({ where }),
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

  async findPublicByProperty(propertyId: string, status?: RoomStatus) {
    const where: Prisma.RoomWhereInput = { propertyId };
    if (status) where.status = status;

    return this.prisma.room.findMany({
      where,
      orderBy: { roomNumber: 'asc' },
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        _count: { select: { residents: { where: { status: true } } } },
      },
    });
  }

  async findById(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        property: true,
        images: { orderBy: { isPrimary: 'desc' } },
        residents: {
          where: { status: true },
          take: 1,
        },
      },
    });

    if (!room) throw new NotFoundException('Room not found');
    return room;
  }

  async create(dto: CreateRoomDto, tenantId: string) {
    const property = await this.prisma.property.findFirst({
      where: { id: dto.propertyId, ...(tenantId ? { tenantId } : {}) },
    });
    if (!property) throw new BadRequestException('Property not found or not yours');

    const existing = await this.prisma.room.findUnique({
      where: { propertyId_roomNumber: { propertyId: dto.propertyId, roomNumber: dto.roomNumber } },
    });
    if (existing) throw new BadRequestException('Room number already exists in this property');

    return this.prisma.room.create({
      data: {
        roomNumber: dto.roomNumber,
        price: dto.price,
        deposit: dto.deposit || 0,
        description: dto.description,
        facilities: dto.facilities ? JSON.stringify(dto.facilities) : '[]',
        size: dto.size,
        floor: dto.floor,
        status: dto.status || RoomStatus.AVAILABLE,
        propertyId: dto.propertyId,
      },
      include: { property: true, images: true },
    });
  }

  async update(id: string, dto: UpdateRoomDto) {
    const room = await this.prisma.room.findUnique({ where: { id } });
    if (!room) throw new NotFoundException('Room not found');

    if (dto.roomNumber && dto.propertyId) {
      const existing = await this.prisma.room.findUnique({
        where: { propertyId_roomNumber: { propertyId: dto.propertyId, roomNumber: dto.roomNumber } },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException('Room number already exists in this property');
      }
    }

    const updateData: any = { ...dto };
    if (dto.facilities) updateData.facilities = JSON.stringify(dto.facilities);

    return this.prisma.room.update({
      where: { id },
      data: updateData,
      include: { property: true, images: true },
    });
  }

  async remove(id: string) {
    const room = await this.prisma.room.findUnique({ where: { id } });
    if (!room) throw new NotFoundException('Room not found');

    return this.prisma.room.delete({ where: { id } });
  }

  async addImage(roomId: string, url: string, isPrimary: boolean) {
    const room = await this.prisma.room.findUnique({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Room not found');

    if (isPrimary) {
      await this.prisma.roomImage.updateMany({
        where: { roomId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return this.prisma.roomImage.create({
      data: { url, isPrimary, roomId },
    });
  }

  async removeImage(imageId: string) {
    const image = await this.prisma.roomImage.findUnique({ where: { id: imageId } });
    if (!image) throw new NotFoundException('Image not found');

    return this.prisma.roomImage.delete({ where: { id: imageId } });
  }

  async updateStatus(id: string, dto: UpdateRoomStatusDto) {
    const room = await this.prisma.room.findUnique({ where: { id } });
    if (!room) throw new NotFoundException('Room not found');

    return this.prisma.room.update({
      where: { id },
      data: { status: dto.status },
      include: { property: true },
    });
  }
}
