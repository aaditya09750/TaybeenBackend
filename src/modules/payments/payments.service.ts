import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { OrderStatus, PaymentMethod, PaymentStatus } from "../../common/enums";
import { BusinessException, NotFoundException } from "../../common/exceptions";
import { Order, OrderDocument } from "../orders/schemas";
import { CreatePaymentOrderDto, VerifyPaymentDto } from "./dto";
import { RazorpayService } from "./razorpay.service";
import { CouponsService } from "../coupons/coupons.service";
import { AffiliatesService } from "../affiliates/affiliates.service";
import { MailService } from "../mail/mail.service";

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    private readonly razorpayService: RazorpayService,
    private readonly couponsService: CouponsService,
    private readonly affiliatesService: AffiliatesService,
    private readonly mailService: MailService
  ) {}

  async createPaymentOrder(dto: CreatePaymentOrderDto) {
    const order = await this.orderModel.findById(dto.orderId);
    if (!order) {
      throw new NotFoundException("Order");
    }

    if (order.paymentMethod === PaymentMethod.CashOnDelivery) {
      throw new BusinessException("Cash on delivery orders do not require online payment");
    }

    if (order.paymentStatus === PaymentStatus.Captured) {
      throw new BusinessException("Order is already paid");
    }

    const razorpayOrder = await this.razorpayService.createOrder(order.total, order.hexId);

    order.razorpayOrderId = razorpayOrder.razorpayOrderId;
    await order.save();

    return {
      orderId: order._id.toString(),
      hexId: order.hexId,
      ...razorpayOrder,
    };
  }

  async verifyPayment(dto: VerifyPaymentDto) {
    const order = await this.orderModel.findById(dto.orderId);
    if (!order) {
      throw new NotFoundException("Order");
    }

    const isValid = this.razorpayService.verifyPaymentSignature(
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature
    );

    if (!isValid) {
      throw new BusinessException("Payment verification failed");
    }

    await this.processCapturedPayment(order, dto.razorpayPaymentId);

    return {
      orderId: order._id.toString(),
      hexId: order.hexId,
      paymentStatus: order.paymentStatus,
      status: order.status,
      message: "Payment verified successfully",
    };
  }

  async handleWebhook(rawBody: string, signature?: string) {
    if (!signature || !this.razorpayService.verifyWebhookSignature(rawBody, signature)) {
      throw new BusinessException("Invalid webhook signature");
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: { payment?: { entity?: { order_id?: string; id?: string } } };
    };

    if (payload.event === "payment.captured") {
      const razorpayOrderId = payload.payload?.payment?.entity?.order_id;
      const razorpayPaymentId = payload.payload?.payment?.entity?.id;

      if (razorpayOrderId && razorpayPaymentId) {
        const order = await this.orderModel.findOne({ razorpayOrderId });
        if (order) {
          await this.processCapturedPayment(order, razorpayPaymentId);
        }
      }
    }

    return { received: true };
  }

  private async processCapturedPayment(order: OrderDocument, paymentId: string) {
    if (order.paymentStatus === PaymentStatus.Captured) {
      return;
    }

    order.razorpayPaymentId = paymentId;
    order.paymentStatus = PaymentStatus.Captured;
    order.status = OrderStatus.Processing;

    // Fetch and map exact payment method from Razorpay
    let paymentMethod: PaymentMethod = order.paymentMethod;
    try {
      const paymentDetails = await this.razorpayService.fetchPaymentDetails(paymentId);
      if (paymentDetails && paymentDetails.method) {
        const method = paymentDetails.method;
        if (method === "upi") {
          paymentMethod = PaymentMethod.UPI;
        } else if (method === "card") {
          paymentMethod = PaymentMethod.CreditCard;
        } else if (method === "netbanking") {
          paymentMethod = PaymentMethod.Netbanking;
        } else if (method === "wallet") {
          paymentMethod = PaymentMethod.Wallet;
        } else {
          const formatted = method.charAt(0).toUpperCase() + method.slice(1);
          if (Object.values(PaymentMethod).includes(formatted as any)) {
            paymentMethod = formatted as PaymentMethod;
          }
        }
      }
    } catch (err) {
      console.error(`Failed to fetch payment method details for ${paymentId}:`, err);
    }

    order.paymentMethod = paymentMethod;
    await order.save();

    // Trigger Coupon Usage & Affiliate Credits post-capture
    if (order.couponCode) {
      try {
        const validation = await this.couponsService.validate({
          code: order.couponCode,
          orderSubtotal: order.subtotal,
        });
        if (validation.coupon) {
          await this.couponsService.applyCoupon(validation.coupon, order.discount);
          if (validation.coupon.affiliateId) {
            await this.affiliatesService.recordSale(validation.coupon.affiliateId, order.total);
          }
        }
      } catch (err) {
        console.error("Failed to process coupon/affiliate for payment capture:", err);
      }
    }

    // Trigger customer and admin emails post-capture
    this.mailService
      .sendOrderConfirmationEmail(
        order.customerEmail,
        order.customerName,
        order.hexId,
        order.total,
        order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        }))
      )
      .catch((err) => {
        console.error(`Failed to send order confirmation email for #${order.hexId}:`, err);
      });

    this.mailService
      .sendNewOrderAdminNotification(
        order.hexId,
        order.customerName,
        order.customerEmail,
        order.total,
        order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        }))
      )
      .catch((err) => {
        console.error(`Failed to send new order admin notification for #${order.hexId}:`, err);
      });
  }
}
