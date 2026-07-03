import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ collection: "categories" })
export class Category implements BaseDocument {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: "" })
  description: string;

  @Prop({ default: 0 })
  gstPercent: number;

  @Prop({ default: true })
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const CategorySchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Category));

CategorySchema.index({ slug: 1 }, { unique: true });
CategorySchema.index({ isActive: 1, name: 1 });
