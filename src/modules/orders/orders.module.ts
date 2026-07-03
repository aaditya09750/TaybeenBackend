import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AuthModule } from "../auth/auth.module";
import { AffiliatesModule } from "../affiliates/affiliates.module";
import { CouponsModule } from "../coupons/coupons.module";
import { Product, ProductSchema } from "../products/schemas";
import { OrdersController } from "./orders.controller";
import { OrdersService } from "./orders.service";
import { Order, OrderSchema } from "./schemas";
import {
  CustomizationSettings,
  CustomizationSchema,
} from "../customization/schemas/customization.schema";
import { MailModule } from "../mail/mail.module";

@Module({
  imports: [
    AuthModule,
    AffiliatesModule,
    CouponsModule,
    MailModule,
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: Product.name, schema: ProductSchema },
      { name: CustomizationSettings.name, schema: CustomizationSchema },
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService, MongooseModule],
})
export class OrdersModule {}
