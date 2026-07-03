import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Schema as MongooseSchema } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";

export type StockTransactionDocument = HydratedDocument<StockTransaction>;

@Schema({ collection: "stock_transactions" })
export class StockTransaction implements BaseDocument {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: "Vendor", required: true })
  vendorId: string;

  @Prop({
    type: [
      {
        productId: { type: MongooseSchema.Types.ObjectId, ref: "Product", required: true },
        variantId: { type: String, required: false },
        productName: { type: String, required: true },
        quantity: { type: Number, required: true, min: 0 },
        price: { type: Number, required: true, min: 0 },
        totalAmount: { type: Number, required: true },
        receivedOn: { type: Date, required: true },
      },
    ],
    default: [],
  })
  items: Array<{
    productId: string;
    variantId?: string;
    productName: string;
    quantity: number;
    price: number;
    totalAmount: number;
    receivedOn: Date;
  }>;

  @Prop({ required: true, min: 0 })
  totalAmount: number;

  @Prop({ required: true })
  receivedDate: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const StockTransactionSchema = applyDefaultSchemaOptions(
  SchemaFactory.createForClass(StockTransaction)
);

StockTransactionSchema.index({ vendorId: 1 });
StockTransactionSchema.index({ receivedDate: -1 });
