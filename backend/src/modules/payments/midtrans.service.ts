import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class MidtransService {
  private readonly logger = new Logger(MidtransService.name);
  private readonly baseUrl: string;
  private readonly serverKey: string;

  constructor(private config: ConfigService) {
    const isProduction = config.get('MIDTRANS_IS_PRODUCTION') === 'true';
    this.baseUrl = isProduction
      ? 'https://app.midtrans.com/snap/v1'
      : 'https://app.sandbox.midtrans.com/snap/v1';
    this.serverKey = config.get('MIDTRANS_SERVER_KEY') || '';
  }

  async createSnapTransaction(params: {
    orderId: string;
    grossAmount: number;
    customerDetails: {
      firstName: string;
      email?: string;
      phone?: string;
    };
    items?: Array<{
      id: string;
      price: number;
      quantity: number;
      name: string;
    }>;
  }): Promise<{ token: string; redirectUrl: string }> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/transactions`,
        {
          transaction_details: {
            order_id: params.orderId,
            gross_amount: params.grossAmount,
          },
          customer_details: params.customerDetails,
          item_details: params.items,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Basic ${Buffer.from(this.serverKey + ':').toString('base64')}`,
          },
        },
      );

      return {
        token: response.data.token,
        redirectUrl: response.data.redirect_url,
      };
    } catch (error) {
      this.logger.error('Midtrans create transaction failed', error.response?.data || error.message);
      throw error;
    }
  }

  verifySignature(notification: any): boolean {
    const { order_id, status_code, gross_amount, signature_key } = notification;
    const hash = crypto
      .createHash('sha512')
      .update(order_id + status_code + gross_amount + this.serverKey)
      .digest('hex');
    return hash === signature_key;
  }

  async getTransactionStatus(orderId: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${orderId}/status`,
        {
          headers: {
            Authorization: `Basic ${Buffer.from(this.serverKey + ':').toString('base64')}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      this.logger.error('Midtrans get status failed', error.message);
      throw error;
    }
  }
}
