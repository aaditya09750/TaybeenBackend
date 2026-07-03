import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { MAIL_CONFIG_KEY } from "../../config/mail.config";
import {
  getWelcomeTemplate,
  getPasswordResetTemplate,
  getOrderConfirmationTemplate,
  getInvoiceTemplate,
  getOfferTemplate,
  InvoiceTemplateData,
  OfferTemplateData,
  getProductAnnouncementTemplate,
  ProductAnnouncementData,
  getAffiliateApprovedTemplate,
  getAffiliateRejectedTemplate,
  getNewOrderAdminTemplate,
  getContactUsTemplate,
  ContactUsTemplateData,
} from "./templates";

interface OrderItemSummary {
  name: string;
  quantity: number;
  price: number;
}

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>(`${MAIL_CONFIG_KEY}.host`);
    const port = this.configService.get<number>(`${MAIL_CONFIG_KEY}.port`);
    const secure = this.configService.get<boolean>(`${MAIL_CONFIG_KEY}.secure`);
    const user = this.configService.get<string>(`${MAIL_CONFIG_KEY}.user`);
    const pass = this.configService.get<string>(`${MAIL_CONFIG_KEY}.pass`);

    // Only establish auth config if credentials are set
    const auth = user && pass ? { user, pass } : undefined;

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth,
    });
  }

  async sendMail(to: string, subject: string, html: string): Promise<boolean> {
    const fromName =
      this.configService.get<string>(`${MAIL_CONFIG_KEY}.fromName`) ?? "Taybeen Support";
    const fromEmail =
      this.configService.get<string>(`${MAIL_CONFIG_KEY}.fromEmail`) ?? "no-reply@taybeen.local";

    try {
      await this.transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to,
        subject,
        html,
      });
      this.logger.log(`Email sent successfully to ${to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  private getFrontendUrl(): string {
    return this.configService.get<string[]>("app.corsOrigins")?.[0] ?? "http://localhost:3000";
  }

  private getBackendUrl(): string {
    return this.configService.get<string>("app.url") ?? "http://localhost:5000";
  }

  async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getWelcomeTemplate(name, frontendUrl, backendUrl);
    return this.sendMail(email, "Welcome to Taybeen!", html);
  }

  async sendPasswordResetEmail(email: string, name: string, resetLink: string): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getPasswordResetTemplate(name, resetLink, frontendUrl, backendUrl);
    return this.sendMail(email, "Reset Your Taybeen Password", html);
  }

  async sendOrderConfirmationEmail(
    email: string,
    name: string,
    orderId: string,
    totalAmount: number,
    items: OrderItemSummary[]
  ): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getOrderConfirmationTemplate(
      name,
      orderId,
      totalAmount,
      items,
      frontendUrl,
      backendUrl
    );
    return this.sendMail(email, `Order Confirmation #${orderId}`, html);
  }

  async sendNewOrderAdminNotification(
    orderId: string,
    customerName: string,
    customerEmail: string,
    totalAmount: number,
    items: OrderItemSummary[]
  ): Promise<boolean> {
    const fromEmail =
      this.configService.get<string>(`${MAIL_CONFIG_KEY}.fromEmail`) ?? "admin@taybeen.local";

    const adminUrl = this.configService.get<string>("app.adminUrl") ?? "http://localhost:3001";
    const backendUrl = this.getBackendUrl();

    const html = getNewOrderAdminTemplate(
      orderId,
      customerName,
      customerEmail,
      totalAmount,
      items,
      adminUrl,
      backendUrl
    );

    return this.sendMail(fromEmail, `New Order Received #${orderId}`, html);
  }

  async sendInvoiceEmail(
    email: string,
    data: Omit<InvoiceTemplateData, "frontendUrl" | "backendUrl">
  ): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getInvoiceTemplate({ ...data, frontendUrl, backendUrl });
    return this.sendMail(email, `Invoice for Order #${data.orderId}`, html);
  }

  async sendOfferEmail(
    email: string,
    data: Omit<OfferTemplateData, "frontendUrl" | "backendUrl">
  ): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getOfferTemplate({ ...data, frontendUrl, backendUrl });
    return this.sendMail(email, data.offerTitle ?? "Exclusive Offer Awaits!", html);
  }

  async sendProductAnnouncementEmail(
    email: string,
    name: string,
    data: Omit<ProductAnnouncementData, "name" | "frontendUrl" | "backendUrl">
  ): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getProductAnnouncementTemplate({ ...data, name, frontendUrl, backendUrl });
    return this.sendMail(email, "Introducing Our Newest Addition", html);
  }

  async sendAffiliateApprovedEmail(
    email: string,
    name: string,
    couponCode: string
  ): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getAffiliateApprovedTemplate({ name, couponCode, frontendUrl, backendUrl });
    return this.sendMail(email, "Affiliate Application Approved!", html);
  }

  async sendAffiliateRejectedEmail(email: string, name: string): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getAffiliateRejectedTemplate({ name, frontendUrl, backendUrl });
    return this.sendMail(email, "Update on Your Affiliate Application", html);
  }

  async sendContactInquiryEmail(
    adminEmail: string,
    data: Omit<ContactUsTemplateData, "frontendUrl" | "backendUrl">
  ): Promise<boolean> {
    const frontendUrl = this.getFrontendUrl();
    const backendUrl = this.getBackendUrl();
    const html = getContactUsTemplate({ ...data, frontendUrl, backendUrl });
    const subject = `New Contact Form Submission: ${data.subject}`;
    return this.sendMail(adminEmail, subject, html);
  }
}
