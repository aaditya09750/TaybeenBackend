import { join } from "path";
import { Logger, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import compression from "compression";
import helmet from "helmet";
import { Request, Response } from "express";
import { AppModule } from "./app.module";
import { APP_CONFIG_KEY } from "./config/app.config";
import { SWAGGER_CONFIG_KEY } from "./config/swagger.config";
import { createValidationPipe } from "./common/pipes";

interface RequestWithRawBody extends Request {
  rawBody?: string;
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ["error", "warn", "log", "debug", "verbose"],
  });

  app.useStaticAssets(join(__dirname, "..", "public"), {
    prefix: "/public/",
  });

  const configService = app.get(ConfigService);
  const logger = new Logger("Bootstrap");

  const port = configService.get<number>(`${APP_CONFIG_KEY}.port`) ?? 5000;
  const apiPrefix = configService.get<string>(`${APP_CONFIG_KEY}.apiPrefix`) ?? "api";
  const apiVersion = configService.get<string>(`${APP_CONFIG_KEY}.apiVersion`) ?? "1";
  const corsOrigins = configService.get<string[]>(`${APP_CONFIG_KEY}.corsOrigins`) ?? [];
  const bodyLimit = configService.get<number>(`${APP_CONFIG_KEY}.bodyLimit`) ?? 1048576;
  const nodeEnv = configService.get<string>(`${APP_CONFIG_KEY}.nodeEnv`) ?? "development";
  const appName = configService.get<string>(`${APP_CONFIG_KEY}.name`) ?? "Taybeen API";

  app.use(helmet());
  app.use(compression());
  app.useBodyParser("json", {
    limit: bodyLimit,
    verify: (req: RequestWithRawBody, res: Response, buf: Buffer) => {
      if (req.url && req.url.includes("/payments/webhook")) {
        req.rawBody = buf.toString("utf8");
      }
    },
  });
  app.useBodyParser("urlencoded", { extended: true, limit: bodyLimit });

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  });

  app.setGlobalPrefix(apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: apiVersion,
  });

  app.useGlobalPipes(createValidationPipe());

  const swaggerEnabled = configService.get<boolean>(`${SWAGGER_CONFIG_KEY}.enabled`) ?? true;

  if (swaggerEnabled) {
    const swaggerTitle = configService.get<string>(`${SWAGGER_CONFIG_KEY}.title`) ?? appName;
    const swaggerDescription =
      configService.get<string>(`${SWAGGER_CONFIG_KEY}.description`) ?? "Taybeen API documentation";
    const swaggerVersion = configService.get<string>(`${SWAGGER_CONFIG_KEY}.version`) ?? "1.0";
    const swaggerPath = configService.get<string>(`${SWAGGER_CONFIG_KEY}.path`) ?? "docs";

    const config = new DocumentBuilder()
      .setTitle(swaggerTitle)
      .setDescription(swaggerDescription)
      .setVersion(swaggerVersion)
      .addBearerAuth(
        { type: "http", scheme: "bearer", bearerFormat: "JWT", in: "header" },
        "access-token"
      )
      .addTag("Auth", "Admin and customer authentication")
      .addTag("Products", "Catalog management")
      .addTag("Orders", "Order lifecycle")
      .addTag("Payments", "Razorpay integration")
      .addTag("Health", "Service health checks")
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(swaggerPath, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: "alpha",
        operationsSorter: "alpha",
      },
    });

    logger.log(`Swagger docs available at /${swaggerPath}`);
  }

  await app.listen(port);

  logger.log(`${appName} running on port ${port} [${nodeEnv}]`);
  logger.log(`API base: http://localhost:${port}/${apiPrefix}/v${apiVersion}`);
  logger.log(`Health: http://localhost:${port}/${apiPrefix}/v${apiVersion}/health`);
}

bootstrap();
