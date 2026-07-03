import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export enum NotificationType {
  Dispatch = "dispatch",
  Alert = "alert",
  Partner = "partner",
  Review = "review",
}

export type NotificationDocument = HydratedDocument<Notification>;

@Schema({ collection: "notifications" })
export class Notification implements BaseDocument {
  @Prop({ type: String, enum: NotificationType, required: true })
  type: NotificationType;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  message: string;

  @Prop({ default: true })
  isUnread: boolean;

  @Prop({ type: Object })
  metadata?: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}

export const NotificationSchema = applyDefaultSchemaOptions(
  SchemaFactory.createForClass(Notification)
);

NotificationSchema.index({ isUnread: 1, createdAt: -1 });
