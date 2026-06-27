import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string | undefined, filters: {
    page?: number;
    limit?: number;
    search?: string;
    city?: string;
    status?: boolean;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.PropertyWhereInput = {};
    if (tenantId) where.tenantId = tenantId;

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { city: { contains: filters.search } },
      ];
    }
    if (filters.city) {
      where.city = { contains: filters.city };
    }
    if (filters.status !== undefined) {
      where.status = filters.status;
    }

    const [data, total] = await Promise.all([
      this.prisma.property.findMany({
        where,
        skip,
        take: limit,
        include: {
          _count: { select: { rooms: true, images: true } },
          images: { where: { isPrimary: true }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.property.count({ where }),
    ]);

    // Enrich with available rooms count for public search
    const propertyIds = data.map(p => p.id);
    const availableCounts = propertyIds.length > 0 ? await this.prisma.room.groupBy({
      by: ['propertyId'],
      where: { propertyId: { in: propertyIds }, status: 'AVAILABLE' },
      _count: { id: true },
    }) : [];
    const availableMap = new Map(availableCounts.map(a => [a.propertyId, a._count.id]));
    const enriched = data.map(p => ({
      ...p,
      _count: { ...p._count, availableRooms: availableMap.get(p.id) || 0 },
    }));

    return {
      data: enriched,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: {
        images: { orderBy: { isPrimary: 'desc' } },
        rooms: {
          include: { _count: { select: { residents: { where: { status: true } } } } },
          orderBy: { roomNumber: 'asc' },
        },
        _count: { select: { rooms: true } },
      },
    });

    if (!property) throw new NotFoundException('Property not found');
    return property;
  }

  async create(dto: CreatePropertyDto, tenantId: string) {
    const slug = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + '-' + Date.now();

    const property = await this.prisma.property.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        address: dto.address,
        city: dto.city,
        province: dto.province,
        latitude: dto.latitude,
        longitude: dto.longitude,
        facilities: dto.facilities ? JSON.stringify(dto.facilities) : '[]',
        status: dto.status ?? true,
        tenantId,
      },
      include: {
        images: true,
        _count: { select: { rooms: true } },
      },
    });

    return property;
  }

  async update(id: string, dto: UpdatePropertyDto) {
    const property = await this.prisma.property.findUnique({ where: { id } });
    if (!property) throw new NotFoundException('Property not found');

    const data: any = { ...dto };
    if (dto.name) {
      data.slug = dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') + '-' + Date.now();
    }

    return this.prisma.property.update({
      where: { id },
      data,
      include: {
        images: true,
        _count: { select: { rooms: true } },
      },
    });
  }

  async remove(id: string) {
    const property = await this.prisma.property.findUnique({ where: { id } });
    if (!property) throw new NotFoundException('Property not found');

    return this.prisma.property.update({
      where: { id },
      data: { status: false },
    });
  }

  async addImage(propertyId: string, url: string, isPrimary: boolean) {
    const property = await this.prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) throw new NotFoundException('Property not found');

    if (isPrimary) {
      await this.prisma.propertyImage.updateMany({
        where: { propertyId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return this.prisma.propertyImage.create({
      data: { url, isPrimary, propertyId },
    });
  }

  async removeImage(imageId: string) {
    const image = await this.prisma.propertyImage.findUnique({ where: { id: imageId } });
    if (!image) throw new NotFoundException('Image not found');

    return this.prisma.propertyImage.delete({ where: { id: imageId } });
  }
}
