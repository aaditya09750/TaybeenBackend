import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import appConfig from "./config/app.config";
import databaseConfig from "./config/database.config";
import jwtConfig from "./config/jwt.config";
import googleConfig from "./config/google.config";
import razorpayConfig from "./config/razorpay.config";
import swaggerConfig from "./config/swagger.config";
import mailConfig from "./config/mail.config";
import cloudinaryConfig from "./config/cloudinary.config";
import { envValidationSchema } from "./config/env.validation";
import { MailModule } from "./modules/mail/mail.module";
import { MediaModule } from "./modules/media/media.module";
import { GlobalExceptionFilter } from "./common/filters";
import { JwtAuthGuard, RolesGuard, AudienceGuard } from "./common/guards";
import { LoggingInterceptor, TransformResponseInterceptor } from "./common/interceptors";
import { DatabaseModule } from "./database/database.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { AdminsModule } from "./modules/admins/admins.module";
import { ProductsModule } from "./modules/products/products.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { CouponsModule } from "./modules/coupons/coupons.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";
import { AffiliatesModule } from "./modules/affiliates/affiliates.module";
import { CustomizationModule } from "./modules/customization/customization.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { HealthModule } from "./modules/health/health.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { InvoicesModule } from "./modules/invoices/invoices.module";
import { VendorsModule } from "./modules/vendors/vendors.module";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        databaseConfig,
        jwtConfig,
        googleConfig,
        razorpayConfig,
        swaggerConfig,
        mailConfig,
        cloudinaryConfig,
      ],
      validationSchema: envValidationSchema,
      validationOptions: {
        abortEarly: false,
        allowUnknown: true,
      },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: parseInt(process.env.THROTTLE_TTL ?? "60000", 10),
        limit: parseInt(process.env.THROTTLE_LIMIT ?? "100", 10),
      },
    ]),
    DatabaseModule,
    AuthModule,
    UsersModule,
    AdminsModule,
    ProductsModule,
    CategoriesModule,
    OrdersModule,
    PaymentsModule,
    CouponsModule,
    ReviewsModule,
    AffiliatesModule,
    CustomizationModule,
    NotificationsModule,
    HealthModule,
    DashboardModule,
    MailModule,
    MediaModule,
    InvoicesModule,
    VendorsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AudienceGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformResponseInterceptor,
    },
  ],
})
export class AppModule {}
