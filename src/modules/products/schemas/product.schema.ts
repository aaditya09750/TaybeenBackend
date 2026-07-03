import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { ProductStatus } from "../../../common/enums";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";
import { ProductVariant, ProductVariantSchema } from "./product-variant.schema";

export type ProductDocument = HydratedDocument<Product>;

@Schema({ collection: "products" })
export class Product implements BaseDocument {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: "" })
  description: string;

  @Prop({ required: true, trim: true })
  category: string;

  @Prop({ default: 0, min: 0, max: 100 })
  gstPercent: number;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ min: 0, default: 0 })
  costPrice: number;

  @Prop({ default: 0, min: 0, max: 100 })
  discount: number;

  @Prop({ default: 0, min: 0, max: 100 })
  adminProfit: number;

  @Prop({ default: 0, min: 0 })
  stock: number;

  @Prop({ default: "kg" })
  unit: string;

  @Prop({ type: String, enum: ProductStatus, default: ProductStatus.InStock })
  status: ProductStatus;

  @Prop()
  image?: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: [String], default: [] })
  benefits: string[];

  @Prop({ type: [String], default: [] })
  weightOptions: string[];

  @Prop({ type: [ProductVariantSchema], default: [] })
  variants: ProductVariant[];

  @Prop({ default: 0, min: 0 })
  shippingCost: number;

  @Prop({ default: 0, min: 0 })
  packagingCost: number;

  @Prop({ default: 0, min: 0 })
  miscellaneous: number;

  @Prop({ default: 10, min: 0 })
  lowStockThreshold: number;

  @Prop({ default: 0, min: 0, max: 5 })
  rating: number;

  @Prop({ default: 0, min: 0 })
  reviewsCount: number;

  @Prop()
  badge?: string;

  @Prop()
  badgeColor?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isVendorProduct: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const ProductSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Product));

ProductSchema.index({ slug: 1 }, { unique: true });
ProductSchema.index({ category: 1, isActive: 1 });
ProductSchema.index({ status: 1, isActive: 1 });
