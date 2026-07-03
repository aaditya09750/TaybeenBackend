import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { APP_CONFIG_KEY } from "./config/app.config";
import { SWAGGER_CONFIG_KEY } from "./config/swagger.config";
import { MailService } from "./modules/mail/mail.service";
import { ContactDto } from "./common/dto";
import { BusinessException } from "./common/exceptions";

@Injectable()
export class AppService {
  constructor(
    private readonly configService: ConfigService,
    private readonly mailService: MailService
  ) {}

  getInfo() {
    const apiPrefix = this.configService.get<string>(`${APP_CONFIG_KEY}.apiPrefix`);
    const apiVersion = this.configService.get<string>(`${APP_CONFIG_KEY}.apiVersion`);
    const swaggerPath = this.configService.get<string>(`${SWAGGER_CONFIG_KEY}.path`);

    return {
      name: this.configService.get<string>(`${APP_CONFIG_KEY}.name`),
      version: apiVersion,
      documentation: `/${swaggerPath}`,
      basePath: `/${apiPrefix}/v${apiVersion}`,
      status: "ready",
      phase: "1 — scaffold",
    };
  }

  async handleContactForm(dto: ContactDto) {
    const adminEmail = this.configService.get<string>("mail.user") || "admin@taybeen.com";
    const sent = await this.mailService.sendContactInquiryEmail(adminEmail, dto);
    if (!sent) {
      throw new BusinessException("Failed to send message. Please try again later.");
    }

    return {
      success: true,
      message: "Your message has been sent successfully.",
    };
  }
}
