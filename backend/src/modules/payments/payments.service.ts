import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { MidtransService } from './midtrans.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { CreateSnapTransactionDto } from './dto/create-snap-transaction.dto';
import { Prisma } from '@prisma/client';
import { PaymentStatus, PaymentMethod, InvoiceStatus } from '../../common/enums';;

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly midtransService: MidtransService,
    private readonly config: ConfigService,
    @InjectQueue('whatsapp') private readonly whatsappQueue: Queue,
  ) {}

  async findAll(tenantId: string, filters: {
    page?: number;
    limit?: number;
    status?: PaymentStatus;
    method?: PaymentMethod;
    startDate?: string;
    endDate?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.PaymentWhereInput = {};
    if (tenantId) where.tenantId = tenantId;

    if (filters.status) where.status = filters.status;
    if (filters.method) where.method = filters.method;
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
      if (filters.endDate) where.createdAt.lte = new Date(filters.endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        include: {
          invoice: { select: { id: true, invoiceNumber: true, amount: true } },
          booking: { select: { id: true, bookingCode: true } },
          resident: { select: { id: true, fullName: true, phone: true } },
          logs: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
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
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        invoice: { include: { resident: true } },
        booking: true,
        resident: true,
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async create(dto: CreatePaymentDto, tenantId: string) {
    const count = await this.prisma.payment.count({ where: { ...(tenantId ? { tenantId } : {}) } });
    const date = new Date();
    const yymm = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}`;
    const paymentCode = `PAY-${yymm}-${String(count + 1).padStart(6, '0')}`;

    const payment = await this.prisma.payment.create({
      data: {
        paymentCode,
        amount: dto.amount,
        method: dto.method,
        status: PaymentStatus.PAID,
        paidAt: new Date(),
        notes: dto.notes,
        bookingId: dto.bookingId,
        invoiceId: dto.invoiceId,
        residentId: dto.residentId,
        tenantId,
      },
      include: {
        invoice: true,
        resident: { select: { id: true, fullName: true, phone: true } },
      },
    });

    if (dto.invoiceId) {
      await this.updateInvoiceStatus(dto.invoiceId);
    }

    try {
      if (payment.resident?.phone) {
        await this.whatsappQueue.add('send-payment-notification', {
          phone: payment.resident.phone,
          name: payment.resident.fullName,
          paymentCode,
          amount: dto.amount,
          method: dto.method,
        });
      }
    } catch (error) {
      this.logger.error('Failed to send payment WhatsApp notification', error);
    }

    return payment;
  }

  async createSnapTransaction(dto: CreateSnapTransactionDto, tenantId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: dto.paymentId },
      include: { invoice: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Payment is not in pending status');
    }

    const result = await this.midtransService.createSnapTransaction({
      orderId: payment.paymentCode,
      grossAmount: Number(payment.amount),
      customerDetails: {
        firstName: dto.customerName,
        email: dto.customerEmail,
        phone: dto.customerPhone,
      },
    });

    await this.prisma.payment.update({
      where: { id: dto.paymentId },
      data: {
        snapToken: result.token,
        redirectUrl: result.redirectUrl,
      },
    });

    await this.prisma.paymentLog.create({
      data: {
        status: 'SNAP_CREATED',
        message: 'Snap transaction created',
        rawResponse: JSON.stringify(result),
        paymentId: dto.paymentId,
      },
    });

    return {
      ...result,
      clientKey: this.config.get('MIDTRANS_CLIENT_KEY'),
    };
  }

  async processMidtransWebhook(notification: any) {
    if (!this.midtransService.verifySignature(notification)) {
      throw new BadRequestException('Invalid signature');
    }

    const { order_id, transaction_status, fraud_status, status_code, gross_amount, transaction_id } = notification;

    const payment = await this.prisma.payment.findUnique({
      where: { paymentCode: order_id },
      include: { resident: true, invoice: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');

    let newStatus: PaymentStatus;

    if (transaction_status === 'capture') {
      newStatus = fraud_status === 'accept' ? PaymentStatus.PAID : PaymentStatus.FAILED;
    } else if (transaction_status === 'settlement') {
      newStatus = PaymentStatus.PAID;
    } else if (transaction_status === 'deny' || transaction_status === 'cancel') {
      newStatus = PaymentStatus.FAILED;
    } else if (transaction_status === 'expire') {
      newStatus = PaymentStatus.EXPIRED;
    } else if (transaction_status === 'pending') {
      newStatus = PaymentStatus.PENDING;
    } else {
      newStatus = PaymentStatus.FAILED;
    }

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: newStatus,
        transactionId: transaction_id,
        paidAt: newStatus === PaymentStatus.PAID ? new Date() : undefined,
      },
    });

    await this.prisma.paymentLog.create({
      data: {
        status: transaction_status,
        message: `Midtrans notification: ${transaction_status} (${fraud_status})`,
        rawResponse: JSON.stringify({ transaction_status, fraud_status, status_code, gross_amount, transaction_id }),
        paymentId: payment.id,
      },
    });

    if (newStatus === PaymentStatus.PAID && payment.invoiceId) {
      await this.updateInvoiceStatus(payment.invoiceId);
    }

    try {
      if (payment.resident?.phone && newStatus === PaymentStatus.PAID) {
        await this.whatsappQueue.add('send-payment-success', {
          phone: payment.resident.phone,
          name: payment.resident.fullName,
          paymentCode: order_id,
          amount: gross_amount,
        });
      }
    } catch (error) {
      this.logger.error('Failed to send payment success notification', error);
    }

    return { status: newStatus, transactionStatus: transaction_status };
  }

  async requestRefund(paymentId: string, reason?: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { invoice: true, resident: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== PaymentStatus.PAID) {
      throw new BadRequestException('Only paid payments can be refunded');
    }

    const updated = await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: PaymentStatus.REFUNDED },
    });

    await this.prisma.paymentLog.create({
      data: {
        status: 'REFUNDED',
        message: reason || 'Refund requested',
        paymentId,
      },
    });

    if (payment.invoiceId) {
      await this.prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: InvoiceStatus.PENDING,
          paidAt: null,
        },
      });
    }

    return updated;
  }

  private async updateInvoiceStatus(invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { payments: { where: { status: PaymentStatus.PAID } } },
    });
    if (!invoice) return;

    const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);

    if (totalPaid >= Number(invoice.amount)) {
      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: {
          status: InvoiceStatus.PAID,
          paidAt: new Date(),
        },
      });
    }
  }
}
