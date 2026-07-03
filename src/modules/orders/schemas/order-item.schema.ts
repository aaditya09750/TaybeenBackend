import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({ _id: false })
export class OrderItem {
  @Prop()
  productId?: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, min: 1 })
  quantity: number;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ default: "" })
  image: string;

  @Prop()
  weight?: string;

  @Prop()
  sku?: string;

  @Prop({ default: 0 })
  gstPercent?: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);
