import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { APP_CONFIG_KEY } from "../../config/app.config";

@Injectable()
export class HealthService {
  constructor(private readonly configService: ConfigService) {}

  check() {
    return {
      status: "ok",
      service: this.configService.get<string>(`${APP_CONFIG_KEY}.name`),
      environment: this.configService.get<string>(`${APP_CONFIG_KEY}.nodeEnv`),
      timestamp: new Date().toISOString(),
    };
  }
}
