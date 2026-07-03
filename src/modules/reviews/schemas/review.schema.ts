import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { ReviewRating, ReviewStatus } from "../../../common/enums";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export type ReviewDocument = HydratedDocument<Review>;

@Schema({ collection: "reviews" })
export class Review implements BaseDocument {
  @Prop({ required: true })
  productId: string;

  @Prop({ required: true })
  productName: string;

  @Prop({ required: true })
  orderId: string;

  @Prop()
  userId?: string;

  @Prop({ required: true, trim: true })
  customerName: string;

  @Prop({ required: true, lowercase: true, trim: true })
  customerEmail: string;

  @Prop({ default: "" })
  customerPhone: string;

  @Prop({ type: Number, enum: ReviewRating, required: true })
  rating: ReviewRating;

  @Prop({ required: true, trim: true })
  comment: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: "" })
  selectedImage: string;

  @Prop({ type: String, enum: ReviewStatus, default: ReviewStatus.Pending })
  status: ReviewStatus;

  createdAt: Date;
  updatedAt: Date;
}

export const ReviewSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Review));

ReviewSchema.index({ productId: 1, status: 1, createdAt: -1 });
ReviewSchema.index({ status: 1, createdAt: -1 });
ReviewSchema.index({ orderId: 1 });
