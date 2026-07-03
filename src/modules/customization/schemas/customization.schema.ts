import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export type CustomizationDocument = HydratedDocument<CustomizationSettings>;

export const CUSTOMIZATION_KEY = "default";

@Schema({ collection: "customization_settings" })
export class CustomizationSettings implements BaseDocument {
  @Prop({ required: true, default: CUSTOMIZATION_KEY })
  key: string;

  @Prop({ type: Object, default: {} })
  hero: Record<string, unknown>;

  @Prop({ type: Object, default: {} })
  story: Record<string, unknown>;

  @Prop({ type: Object, default: {} })
  offer: Record<string, unknown>;

  @Prop({ type: Object, default: {} })
  delivery: Record<string, unknown>;

  @Prop({ type: Object, default: {} })
  gifting: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}

export const CustomizationSchema = applyDefaultSchemaOptions(
  SchemaFactory.createForClass(CustomizationSettings)
);

CustomizationSchema.index({ key: 1 }, { unique: true });

export const CUSTOMIZATION_SECTIONS = ["hero", "story", "offer", "delivery", "gifting"] as const;
export type CustomizationSection = (typeof CUSTOMIZATION_SECTIONS)[number];
