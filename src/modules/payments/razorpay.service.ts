import * as crypto from "crypto";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Razorpay from "razorpay";
import { RAZORPAY_CONFIG_KEY } from "../../config/razorpay.config";
import { BusinessException } from "../../common/exceptions";

export interface RazorpayOrderResult {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

@Injectable()
export class RazorpayService {
  private client: Razorpay | null = null;

  constructor(private readonly configService: ConfigService) {}

  private getClient(): Razorpay {
    if (this.client) {
      return this.client;
    }

    const keyId = this.configService.get<string>(`${RAZORPAY_CONFIG_KEY}.keyId`);
    const keySecret = this.configService.get<string>(`${RAZORPAY_CONFIG_KEY}.keySecret`);

    if (!keyId || !keySecret) {
      throw new BusinessException("Razorpay is not configured on the server");
    }

    this.client = new Razorpay({ key_id: keyId, key_secret: keySecret });
    return this.client;
  }

  getKeyId(): string {
    const keyId = this.configService.get<string>(`${RAZORPAY_CONFIG_KEY}.keyId`);
    if (!keyId) {
      throw new BusinessException("Razorpay is not configured on the server");
    }
    return keyId;
  }

  async createOrder(amountInRupees: number, receipt: string): Promise<RazorpayOrderResult> {
    const client = this.getClient();
    const order = await client.orders.create({
      amount: Math.round(amountInRupees * 100),
      currency: "INR",
      receipt,
    });

    return {
      razorpayOrderId: order.id,
      amount: amountInRupees,
      currency: order.currency,
      keyId: this.getKeyId(),
    };
  }

  verifyPaymentSignature(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
  ): boolean {
    const keySecret = this.configService.get<string>(`${RAZORPAY_CONFIG_KEY}.keySecret`);
    if (!keySecret) {
      throw new BusinessException("Razorpay is not configured on the server");
    }

    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expected = crypto.createHmac("sha256", keySecret).update(payload).digest("hex");
    return expected === razorpaySignature;
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const webhookSecret = this.configService.get<string>(`${RAZORPAY_CONFIG_KEY}.webhookSecret`);
    if (!webhookSecret || !signature) {
      return false;
    }

    const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

    try {
      const expectedBuffer = Buffer.from(expected, "hex");
      const signatureBuffer = Buffer.from(signature, "hex");

      if (expectedBuffer.length !== signatureBuffer.length) {
        return false;
      }

      return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
    } catch {
      return false;
    }
  }

  async fetchPaymentDetails(paymentId: string): Promise<any> {
    const client = this.getClient();
    return client.payments.fetch(paymentId);
  }
}
