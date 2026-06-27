import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';

@Processor('whatsapp')
export class WhatsappProcessor {
  private readonly logger = new Logger(WhatsappProcessor.name);

  @Process('send-message')
  async handleSendMessage(job: Job) {
    this.logger.log(`Processing WhatsApp message: ${job.id}`);
    const { to, content } = job.data;
    this.logger.log(`Sending WhatsApp to ${to}: ${content}`);
    return { success: true };
  }

  @Process('send-template')
  async handleSendTemplate(job: Job) {
    this.logger.log(`Processing WhatsApp template: ${job.id}`);
    const { to, templateName, variables } = job.data;
    this.logger.log(`Sending template ${templateName} to ${to}`);
    return { success: true };
  }

  @Process('broadcast')
  async handleBroadcast(job: Job) {
    this.logger.log(`Processing WhatsApp broadcast: ${job.id}`);
    const { tenantId, content } = job.data;
    this.logger.log(`Broadcasting to all residents of tenant ${tenantId}`);
    return { success: true };
  }
}
