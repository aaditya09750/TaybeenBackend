import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export type SubscriberDocument = HydratedDocument<Subscriber>;

@Schema({ collection: "subscribers" })
export class Subscriber implements BaseDocument {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ default: true })
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const SubscriberSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Subscriber));
