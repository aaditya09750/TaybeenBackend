import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export type VendorDocument = HydratedDocument<Vendor>;

@Schema({ collection: "vendors" })
export class Vendor implements BaseDocument {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true, unique: true })
  email: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ required: true, trim: true })
  address: string;

  @Prop({ required: true, trim: true })
  city: string;

  @Prop({ required: true, trim: true })
  pinCode: string;

  @Prop({ default: "Dates" })
  category: string;

  @Prop({ type: [String], default: [] })
  suppliedProductIds: string[];

  @Prop({ default: 0, min: 0 })
  totalPurchaseValue: number;

  @Prop({ default: 0, min: 0 })
  totalStockReceived: number;

  @Prop({ default: Date.now })
  joinedDate: Date;

  @Prop({ default: true })
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const VendorSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Vendor));

VendorSchema.index({ email: 1 });
VendorSchema.index({ isActive: 1 });
VendorSchema.index({ name: 1 });
