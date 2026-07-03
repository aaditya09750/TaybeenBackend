import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { AffiliateStatus, CouponStatus } from "../../../common/enums";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export type AffiliateDocument = HydratedDocument<Affiliate>;

@Schema({ collection: "affiliates" })
export class Affiliate implements BaseDocument {
  @Prop()
  userId?: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop()
  city?: string;

  @Prop()
  occupation?: string;

  @Prop()
  whyJoin?: string;

  @Prop({ type: String, enum: AffiliateStatus, default: AffiliateStatus.Pending })
  status: AffiliateStatus;

  @Prop()
  couponId?: string;

  @Prop({ default: "Not generated" })
  couponCode: string;

  @Prop({ type: String, enum: CouponStatus, default: CouponStatus.None })
  couponStatus: CouponStatus;

  @Prop()
  couponExpiryDate?: Date;

  @Prop()
  discountOffered?: string;

  @Prop()
  refLink?: string;

  @Prop()
  expiredCouponCode?: string;

  @Prop()
  expiredCouponDiscount?: string;

  @Prop()
  expiredCouponExpiryDate?: Date;

  @Prop({ default: -1 })
  salesAmount: number;

  @Prop({ default: 0, min: 0 })
  ordersCount: number;

  @Prop({ default: 10, min: 0 })
  commissionRate: number;

  @Prop({ default: 0, min: 0 })
  totalCommission: number;

  @Prop({ required: true })
  requestedDate: Date;

  @Prop()
  joinedDate?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const AffiliateSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Affiliate));

AffiliateSchema.index({ email: 1 });
AffiliateSchema.index({ userId: 1 });
AffiliateSchema.index({ status: 1, requestedDate: -1 });
