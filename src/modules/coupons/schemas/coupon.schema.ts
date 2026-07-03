import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export enum CouponDiscountType {
  Percent = "percent",
  Fixed = "fixed",
}

export type CouponDocument = HydratedDocument<Coupon>;

@Schema({ collection: "coupons" })
export class Coupon implements BaseDocument {
  @Prop({ required: true, uppercase: true, trim: true })
  code: string;

  @Prop({ type: String, enum: CouponDiscountType, default: CouponDiscountType.Percent })
  discountType: CouponDiscountType;

  @Prop({ required: true, min: 0 })
  discountValue: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  expiryDate?: Date;

  @Prop()
  affiliateId?: string;

  @Prop({ default: 0, min: 0 })
  usageCount: number;

  @Prop()
  maxUsage?: number;

  @Prop({ default: 0, min: 0 })
  minOrderAmount: number;

  createdAt: Date;
  updatedAt: Date;
}

export const CouponSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Coupon));

CouponSchema.index({ code: 1 }, { unique: true });
CouponSchema.index({ isActive: 1, expiryDate: 1 });
