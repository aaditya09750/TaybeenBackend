import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({ _id: true })
export class ProductVariant {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 0, default: 0 })
  stock: number;

  @Prop()
  weight?: string;
}

export const ProductVariantSchema = SchemaFactory.createForClass(ProductVariant);
