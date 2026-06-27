import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { Prisma } from '@prisma/client';
import { ContractStatus } from '../../common/enums';;
import PDFDocument from 'pdfkit';
import * as path from 'path';
import * as fs from 'fs';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class ContractsService {
  private readonly logger = new Logger(ContractsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('email') private readonly emailQueue: Queue,
  ) {}

  async findAll(tenantId: string, filters: {
    page?: number;
    limit?: number;
    status?: ContractStatus;
    residentId?: string;
    roomId?: string;
    search?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ContractWhereInput = {};
    if (tenantId) where.tenantId = tenantId;

    if (filters.status) where.status = filters.status;
    if (filters.residentId) where.residentId = filters.residentId;
    if (filters.roomId) where.roomId = filters.roomId;
    if (filters.search) {
      where.OR = [
        { contractNumber: { contains: filters.search } },
        { resident: { fullName: { contains: filters.search } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.contract.findMany({
        where,
        skip,
        take: limit,
        include: {
          resident: { select: { id: true, fullName: true, phone: true } },
          room: { select: { id: true, roomNumber: true, property: { select: { name: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.contract.count({ where }),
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
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: {
        resident: true,
        room: { include: { property: true, images: { take: 1 } } },
        invoices: { orderBy: { createdAt: 'desc' }, take: 12 },
      },
    });

    if (!contract) throw new NotFoundException('Contract not found');
    return contract;
  }

  async create(dto: CreateContractDto, tenantId: string) {
    const room = await this.prisma.room.findFirst({
      where: { id: dto.roomId, ...(tenantId ? { property: { tenantId } } : {}) },
    });
    if (!room) throw new BadRequestException('Room not found or not yours');

    const resident = await this.prisma.resident.findFirst({
      where: { id: dto.residentId, ...(tenantId ? { tenantId } : {}) },
    });
    if (!resident) throw new BadRequestException('Resident not found or not yours');

    const contractNumber = await this.generateContractNumber(tenantId);

    const contract = await this.prisma.contract.create({
      data: {
        contractNumber,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        monthlyRent: dto.monthlyRent,
        depositAmount: dto.depositAmount || 0,
        terms: dto.terms,
        notes: dto.notes,
        residentId: dto.residentId,
        roomId: dto.roomId,
        tenantId,
      },
      include: { resident: true, room: { include: { property: true } } },
    });

    try {
      const pdfPath = await this.generatePdf(contract);
      await this.prisma.contract.update({
        where: { id: contract.id },
        data: { pdfUrl: pdfPath },
      });
      contract.pdfUrl = pdfPath;
    } catch (error) {
      this.logger.error('Failed to generate contract PDF', error);
    }

    return contract;
  }

  async update(id: string, dto: UpdateContractDto) {
    const contract = await this.prisma.contract.findUnique({ where: { id } });
    if (!contract) throw new NotFoundException('Contract not found');

    const data: any = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate);
    if (dto.endDate) data.endDate = new Date(dto.endDate);

    return this.prisma.contract.update({
      where: { id },
      data,
      include: { resident: true, room: { include: { property: true } } },
    });
  }

  async signByOwner(id: string, userId: string) {
    const contract = await this.prisma.contract.findUnique({ where: { id } });
    if (!contract) throw new NotFoundException('Contract not found');
    if (contract.signedByOwner) throw new BadRequestException('Already signed by owner');

    return this.prisma.contract.update({
      where: { id },
      data: {
        signedByOwner: true,
        signedAt: new Date(),
      },
    });
  }

  async signByTenant(id: string) {
    const contract = await this.prisma.contract.findUnique({ where: { id } });
    if (!contract) throw new NotFoundException('Contract not found');
    if (contract.signedByTenant) throw new BadRequestException('Already signed by tenant');

    return this.prisma.contract.update({
      where: { id },
      data: {
        signedByTenant: true,
        signedAt: new Date(),
      },
    });
  }

  async getPdf(id: string): Promise<Buffer> {
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: { resident: true, room: { include: { property: true } } },
    });
    if (!contract) throw new NotFoundException('Contract not found');

    if (contract.pdfUrl) {
      const pdfPath = path.resolve(contract.pdfUrl);
      if (fs.existsSync(pdfPath)) {
        return fs.readFileSync(pdfPath);
      }
    }

    return this.generatePdfBuffer(contract);
  }

  private async generatePdf(contract: any): Promise<string> {
    const uploadDir = path.join(process.cwd(), 'uploads', 'contracts');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${contract.contractNumber}.pdf`;
    const filePath = path.join(uploadDir, filename);

    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    this.buildPdfContent(doc, contract);

    doc.end();

    return new Promise((resolve, reject) => {
      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);
    });
  }

  private generatePdfBuffer(contract: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      this.buildPdfContent(doc, contract);
      doc.end();
    });
  }

  private buildPdfContent(doc: PDFKit.PDFDocument, contract: any) {
    const resident = contract.resident || {};
    const room = contract.room || {};
    const property = room.property || {};

    doc.fontSize(20).text('KONTRAK SEWA KONTRAKAN', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Nomor Kontrak: ${contract.contractNumber}`, { align: 'center' });
    doc.moveDown(2);

    doc.fontSize(12).text('DATA PENYEWA', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);
    doc.text(`Nama: ${resident.fullName || '-'}`);
    doc.text(`No. HP: ${resident.phone || '-'}`);
    doc.text(`NIK: ${resident.nik || '-'}`);
    doc.text(`Email: ${resident.email || '-'}`);
    doc.moveDown();

    doc.fontSize(12).text('DATA KAMAR', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);
    doc.text(`Properti: ${property.name || '-'}`);
    doc.text(`Kamar: ${room.roomNumber || '-'}`);
    doc.text(`Harga Sewa: Rp ${Number(contract.monthlyRent).toLocaleString('id-ID')}/bulan`);
    doc.text(`Deposit: Rp ${Number(contract.depositAmount).toLocaleString('id-ID')}`);
    doc.moveDown();

    doc.fontSize(12).text('PERIODE SEWA', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);
    doc.text(`Mulai: ${new Date(contract.startDate).toLocaleDateString('id-ID')}`);
    doc.text(`Berakhir: ${new Date(contract.endDate).toLocaleDateString('id-ID')}`);
    doc.moveDown();

    if (contract.terms) {
      doc.fontSize(12).text('KETENTUAN', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10).text(contract.terms);
      doc.moveDown();
    }

    doc.moveDown(2);
    doc.fontSize(10).text(`Tanda Tangan Pemilik: ${contract.signedByOwner ? '✓ (Sudah ditandatangani)' : '...'}`);
    doc.text(`Tanda Tangan Penyewa: ${contract.signedByTenant ? '✓ (Sudah ditandatangani)' : '...'}`);

    const signingDate = contract.signedAt
      ? new Date(contract.signedAt).toLocaleDateString('id-ID')
      : '...';
    doc.text(`Tanggal Ditandatangani: ${signingDate}`);
  }

  private async generateContractNumber(tenantId: string): Promise<string> {
    const count = await this.prisma.contract.count({ where: { ...(tenantId ? { tenantId } : {}) } });
    const now = new Date();
    const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    return `CNT-${yyyymm}-${String(count + 1).padStart(5, '0')}`;
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async checkExpiringContracts() {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const expiringContracts = await this.prisma.contract.findMany({
      where: {
        status: ContractStatus.ACTIVE,
        endDate: { lte: thirtyDaysFromNow },
      },
      include: { resident: true, tenant: { include: { users: true } } },
    });

    for (const contract of expiringContracts) {
      const daysLeft = Math.ceil(
        (contract.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      );

      const title = daysLeft <= 0 ? 'Kontrak Berakhir' : 'Kontrak Akan Berakhir';
      const message =
        daysLeft <= 0
          ? `Kontrak ${contract.contractNumber} telah berakhir`
          : `Kontrak ${contract.contractNumber} akan berakhir dalam ${daysLeft} hari`;

      await this.prisma.notification.create({
        data: {
          type: daysLeft <= 0 ? 'CONTRACT_EXPIRED' : 'CONTRACT_EXPIRING',
          title,
          message,
          userId: contract.tenant.users[0]?.id || '',
          tenantId: contract.tenantId,
        },
      });

      if (daysLeft <= 0) {
        await this.prisma.contract.update({
          where: { id: contract.id },
          data: { status: ContractStatus.EXPIRED },
        });

        if (contract.residentId) {
          await this.prisma.resident.update({
            where: { id: contract.residentId },
            data: { status: false },
          });
        }
      }
    }

    if (expiringContracts.length > 0) {
      this.logger.log(`Checked ${expiringContracts.length} expiring contracts`);
    }
  }
}
