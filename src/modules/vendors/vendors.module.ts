import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { VendorsController } from "./vendors.controller";
import { VendorsService } from "./vendors.service";
import { Vendor, VendorSchema } from "./schemas/vendor.schema";
import { StockTransaction, StockTransactionSchema } from "./schemas/stock-transaction.schema";
import { Product, ProductSchema } from "../products/schemas/product.schema";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Vendor.name, schema: VendorSchema },
      { name: StockTransaction.name, schema: StockTransactionSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [VendorsController],
  providers: [VendorsService],
  exports: [VendorsService],
})
export class VendorsModule {}
