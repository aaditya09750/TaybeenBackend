import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions } from "../../../database/schemas/base.schema";
import { PaymentStatus } from "../../../common/enums";

export type PaymentDocument = HydratedDocument<Payment>;

@Schema({ collection: "payments" })
export class Payment {
  @Prop({ required: true })
  orderId: string;

  @Prop()
  razorpayOrderId?: string;

  @Prop()
  razorpayPaymentId?: string;

  @Prop()
  razorpaySignature?: string;

  @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.Pending })
  status: PaymentStatus;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: "INR" })
  currency: string;
}

export const PaymentSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Payment));
