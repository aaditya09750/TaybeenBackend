import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Coupon, CouponSchema } from "../coupons/schemas/coupon.schema";
import { Order, OrderSchema } from "../orders/schemas/order.schema";
import { NotificationsModule } from "../notifications/notifications.module";
import { MailModule } from "../mail/mail.module";
import { AffiliatesController } from "./affiliates.controller";
import { AffiliatesService } from "./affiliates.service";
import { Affiliate, AffiliateSchema } from "./schemas";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Affiliate.name, schema: AffiliateSchema },
      { name: Coupon.name, schema: CouponSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
    NotificationsModule,
    MailModule,
  ],
  controllers: [AffiliatesController],
  providers: [AffiliatesService],
  exports: [AffiliatesService],
})
export class AffiliatesModule {}
