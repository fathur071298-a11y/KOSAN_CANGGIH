import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class MailService {
  constructor(@InjectQueue('email') private emailQueue: Queue) {}

  async sendVerificationEmail(to: string, token: string, name: string) {
    await this.emailQueue.add('send-email', {
      to,
      subject: 'Verifikasi Email - Kos Canggih',
      template: 'email-verification',
      data: { name, token, year: new Date().getFullYear() },
    });
  }

  async sendPasswordResetEmail(to: string, token: string, name: string) {
    await this.emailQueue.add('send-email', {
      to,
      subject: 'Reset Password - Kos Canggih',
      template: 'password-reset',
      data: { name, token, year: new Date().getFullYear() },
    });
  }

  async sendInvoiceNotification(to: string, data: any) {
    await this.emailQueue.add('send-email', {
      to,
      subject: `Invoice ${data.invoiceNumber} - Kos Canggih`,
      template: 'invoice',
      data,
    });
  }
}
