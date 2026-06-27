import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { Prisma } from '@prisma/client';
import { InvoiceStatus } from '../../common/enums';;

@Injectable()
export class InvoicesService {
  private readonly logger = new Logger(InvoicesService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('whatsapp') private readonly whatsappQueue: Queue,
    @InjectQueue('email') private readonly emailQueue: Queue,
  ) {}

  async findAll(tenantId: string, filters: {
    page?: number;
    limit?: number;
    status?: InvoiceStatus;
    month?: number;
    year?: number;
    residentId?: string;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.InvoiceWhereInput = {};
    if (tenantId) where.tenantId = tenantId;

    if (filters.status) where.status = filters.status;
    if (filters.month) where.month = filters.month;
    if (filters.year) where.year = filters.year;
    if (filters.residentId) where.residentId = filters.residentId;
    if (filters.search) {
      where.OR = [
        { invoiceNumber: { contains: filters.search } },
        { resident: { fullName: { contains: filters.search } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        include: {
          resident: { select: { id: true, fullName: true, phone: true, room: { select: { roomNumber: true } } } },
          items: true,
          payments: { select: { id: true, amount: true, status: true, method: true, paidAt: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.invoice.count({ where }),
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
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        resident: { include: { room: { select: { roomNumber: true, property: { select: { name: true } } } } } },
        items: true,
        payments: { include: { logs: { orderBy: { createdAt: 'desc' }, take: 5 } } },
      },
    });

    if (!invoice) throw new NotFoundException('Invoice not found');
    return invoice;
  }

  async create(dto: CreateInvoiceDto, tenantId: string) {
    const resident = await this.prisma.resident.findFirst({
      where: { id: dto.residentId, ...(tenantId ? { tenantId } : {}) },
    });
    if (!resident) throw new BadRequestException('Resident not found or not in your tenant');

    const count = await this.prisma.invoice.count({ where: { ...(tenantId ? { tenantId } : {}) } });
    const invoiceNumber = `INV-${dto.year}${String(dto.month).padStart(2, '0')}-${String(count + 1).padStart(5, '0')}`;

    const invoice = await this.prisma.invoice.create({
      data: {
        invoiceNumber,
        amount: dto.amount,
        dueDate: new Date(dto.dueDate),
        month: dto.month,
        year: dto.year,
        description: dto.description,
        residentId: dto.residentId,
        tenantId,
        items: dto.items?.length
          ? {
              create: dto.items.map((item) => ({
                name: item.name,
                amount: item.amount,
                type: item.type || 'RENT',
              })),
            }
          : undefined,
      },
      include: {
        resident: { select: { id: true, fullName: true, phone: true } },
        items: true,
      },
    });

    try {
      await this.whatsappQueue.add('send-invoice-notification', {
        phone: resident.phone,
        name: resident.fullName,
        invoiceNumber,
        amount: dto.amount,
        dueDate: dto.dueDate,
      });
    } catch (error) {
      this.logger.error('Failed to send invoice WhatsApp notification', error);
    }

    try {
      if (resident.email) {
        await this.emailQueue.add('send-invoice-email', {
          to: resident.email,
          name: resident.fullName,
          invoiceNumber,
          amount: dto.amount,
          dueDate: dto.dueDate,
        });
      }
    } catch (error) {
      this.logger.error('Failed to send invoice email notification', error);
    }

    return invoice;
  }

  async addItem(invoiceId: string, dto: { name: string; amount: number; type?: string }) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { items: true },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    if (invoice.status === InvoiceStatus.PAID || invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cannot modify a paid or cancelled invoice');
    }

    const item = await this.prisma.invoiceItem.create({
      data: {
        name: dto.name,
        amount: dto.amount,
        type: dto.type || 'RENT',
        invoiceId,
      },
    });

    const itemsTotal = invoice.items.reduce((sum, i) => sum + Number(i.amount), 0) + dto.amount;

    await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: { amount: itemsTotal + Number(invoice.penaltyAmount) },
    });

    return item;
  }

  async updateStatus(invoiceId: string, status: InvoiceStatus) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) throw new NotFoundException('Invoice not found');

    const updateData: any = { status };
    if (status === InvoiceStatus.PAID) {
      updateData.paidAt = new Date();
    }

    return this.prisma.invoice.update({
      where: { id: invoiceId },
      data: updateData,
      include: {
        resident: { select: { id: true, fullName: true } },
        items: true,
        payments: { select: { id: true, amount: true, status: true, method: true } },
      },
    });
  }

  async addPenalty(invoiceId: string, amount: number) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { items: true },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    if (invoice.status === InvoiceStatus.PAID || invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cannot add penalty to a paid or cancelled invoice');
    }

    const itemsTotal = invoice.items.reduce((sum, i) => sum + Number(i.amount), 0);

    return this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        penaltyAmount: amount,
        amount: itemsTotal + amount,
      },
      include: {
        items: true,
        resident: { select: { id: true, fullName: true } },
      },
    });
  }

  async remove(id: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id } });
    if (!invoice) throw new NotFoundException('Invoice not found');

    return this.prisma.invoice.delete({ where: { id } });
  }

  async scheduleInvoiceGeneration() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const contracts = await this.prisma.contract.findMany({
      where: {
        status: 'ACTIVE',
        startDate: { lte: now },
        endDate: { gte: now },
      },
      include: {
        resident: true,
        room: { include: { property: true } },
      },
    });

    let generated = 0;

    for (const contract of contracts) {
      const existing = await this.prisma.invoice.findFirst({
        where: {
          residentId: contract.residentId,
          month,
          year,
          status: { not: InvoiceStatus.CANCELLED },
        },
      });

      if (existing) continue;

      const count = await this.prisma.invoice.count({ where: { tenantId: contract.tenantId } });
      const invoiceNumber = `INV-${year}${String(month).padStart(2, '0')}-${String(count + 1).padStart(5, '0')}`;
      const dueDate = new Date(year, month - 1, 15);

      await this.prisma.invoice.create({
        data: {
          invoiceNumber,
          amount: Number(contract.monthlyRent),
          dueDate,
          month,
          year,
          description: `Monthly rent for ${contract.room.roomNumber} - ${contract.room.property.name}`,
          residentId: contract.residentId,
          contractId: contract.id,
          tenantId: contract.tenantId,
          items: {
            create: {
              name: 'Monthly Rent',
              amount: Number(contract.monthlyRent),
              type: 'RENT',
            },
          },
        },
      });

      generated++;
    }

    this.logger.log(`Auto-generated ${generated} invoices for ${month}/${year}`);
    return { generated, month, year };
  }
}
