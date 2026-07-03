import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { OrderStatus, PaymentMethod, PaymentStatus } from "../../../common/enums";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";
import { Address, AddressSchema } from "../../../shared/schemas/address.schema";
import { OrderItem, OrderItemSchema } from "./order-item.schema";

export type OrderDocument = HydratedDocument<Order>;

@Schema({ collection: "orders" })
export class Order implements BaseDocument {
  @Prop({ required: true })
  hexId: string;

  @Prop()
  userId?: string;

  @Prop({ required: true })
  customerName: string;

  @Prop({ required: true, lowercase: true, trim: true })
  customerEmail: string;

  @Prop()
  customerPhone?: string;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.Pending })
  status: OrderStatus;

  @Prop({ type: String, enum: PaymentMethod, required: true })
  paymentMethod: PaymentMethod;

  @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.Pending })
  paymentStatus: PaymentStatus;

  @Prop({ type: [OrderItemSchema], default: [] })
  items: OrderItem[];

  @Prop({ default: 0, min: 0 })
  itemsCount: number;

  @Prop({ required: true, min: 0 })
  total: number;

  @Prop({ default: 0, min: 0 })
  subtotal: number;

  @Prop({ default: 0, min: 0 })
  shipping: number;

  @Prop({ default: 0, min: 0 })
  tax: number;

  @Prop({ default: 0, min: 0 })
  discount: number;

  @Prop()
  couponCode?: string;

  @Prop({ type: String, enum: ["Pending", "Paid"], default: "Pending" })
  commissionStatus: "Pending" | "Paid";

  @Prop()
  giftMessage?: string;

  @Prop({ type: AddressSchema, required: true })
  shippingAddress: Address;

  @Prop({ type: AddressSchema })
  billingAddress?: Address;

  @Prop()
  razorpayOrderId?: string;

  @Prop()
  razorpayPaymentId?: string;

  createdAt: Date;
  updatedAt: Date;
}

export const OrderSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(Order));

OrderSchema.index({ hexId: 1 }, { unique: true });
OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ customerEmail: 1 });
