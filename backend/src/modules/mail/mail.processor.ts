import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';

@Processor('email')
export class MailProcessor {
  private readonly logger = new Logger(MailProcessor.name);

  @Process('send-email')
  async handleSendEmail(job: Job) {
    this.logger.log(`Processing email: ${job.id}`);
    const { to, subject, template, data } = job.data;
    this.logger.log(`Sending email to ${to}: ${subject}`);
    return { success: true };
  }
}
