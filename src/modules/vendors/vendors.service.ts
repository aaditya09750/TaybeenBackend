import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Vendor, VendorDocument } from "./schemas/vendor.schema";
import { StockTransaction, StockTransactionDocument } from "./schemas/stock-transaction.schema";
import { Product, ProductDocument } from "../products/schemas/product.schema";
import { CreateVendorDto, UpdateVendorDto, AddStockDto, InitialStockItemDto } from "./dto";
import { resolveProductStatus } from "../products/utils/product.util";

@Injectable()
export class VendorsService {
  constructor(
    @InjectModel(Vendor.name) private readonly vendorModel: Model<VendorDocument>,
    @InjectModel(StockTransaction.name)
    private readonly stockTransactionModel: Model<StockTransactionDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>
  ) {}

  async getKpis() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalVendors = await this.vendorModel.countDocuments({ isActive: true });

    // Count vendors joined this month
    const newThisMonth = await this.vendorModel.countDocuments({
      isActive: true,
      joinedDate: { $gte: startOfMonth },
    });

    // Count distinct products supplied by active vendors
    const vendors = await this.vendorModel.find({ isActive: true });
    const productIdsSet = new Set<string>();
    vendors.forEach((v) => {
      v.suppliedProductIds?.forEach((id) => productIdsSet.add(id));
    });
    const totalProducts = productIdsSet.size;

    // Count low stock products in the catalog
    const lowStockProducts = await this.productModel.countDocuments({
      isActive: true,
      $expr: { $lte: ["$stock", "$lowStockThreshold"] },
    });

    return {
      totalVendors,
      totalVendorsSub: `+${newThisMonth} new this month`,
      totalProducts,
      lowStockProducts,
    };
  }

  async getVendors(search?: string, category?: string, page = 1, limit = 10) {
    const filter: any = { isActive: true };

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    const skip = (page - 1) * limit;
    const total = await this.vendorModel.countDocuments(filter);

    const data = await this.vendorModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Fetch product names for all suppliedProductIds in the result set
    const allProductIds = Array.from(
      new Set(data.flatMap((v) => v.suppliedProductIds || []).filter(Boolean))
    );

    const products = await this.productModel.find({ _id: { $in: allProductIds } }, "name");
    const productNameMap = new Map(products.map((p) => [p.id.toString(), p.name]));

    const mappedData = data.map((v) => {
      const vendorObj = v.toJSON() as any;
      vendorObj.suppliedProductNames = (v.suppliedProductIds || [])
        .map((id) => productNameMap.get(id.toString()))
        .filter(Boolean);
      return vendorObj;
    });

    return {
      data: mappedData,
      meta: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getVendorById(id: string): Promise<VendorDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid Vendor ID format");
    }
    const vendor = await this.vendorModel.findOne({ _id: id, isActive: true });
    if (!vendor) {
      throw new NotFoundException("Vendor not found");
    }
    return vendor;
  }

  async resolveProductNames(productIds: string[]): Promise<string[]> {
    const products = await this.productModel.find({ _id: { $in: productIds || [] } }, "name");
    return products.map((p) => p.name);
  }

  async createVendor(dto: CreateVendorDto): Promise<VendorDocument> {
    // Check email uniqueness
    const existing = await this.vendorModel.findOne({ email: dto.email.toLowerCase().trim() });
    if (existing) {
      if (existing.isActive) {
        throw new BadRequestException("Vendor with this email already exists");
      } else {
        // Reactivate soft-deleted vendor
        existing.isActive = true;
        existing.name = dto.name;
        existing.phone = dto.phone;
        existing.address = dto.address;
        existing.city = dto.city;
        existing.pinCode = dto.pinCode;
        if (dto.category) existing.category = dto.category;
        if (dto.suppliedProductIds) existing.suppliedProductIds = dto.suppliedProductIds;
        await existing.save();

        if (dto.initialStocks && dto.initialStocks.length > 0) {
          await this.addStockTransaction(existing.id, {
            items: dto.initialStocks.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              quantity: item.quantity,
              price: item.price,
              receivedOn: item.receivedOn || new Date().toISOString(),
            })),
          });
        }
        return existing;
      }
    }

    const vendor = new this.vendorModel({
      name: dto.name,
      email: dto.email.toLowerCase().trim(),
      phone: dto.phone,
      address: dto.address,
      city: dto.city,
      pinCode: dto.pinCode,
      category: dto.category || "Dates",
      suppliedProductIds: dto.suppliedProductIds || [],
      joinedDate: new Date(),
    });

    await vendor.save();

    if (dto.initialStocks && dto.initialStocks.length > 0) {
      await this.addStockTransaction(vendor.id, {
        items: dto.initialStocks.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          price: item.price,
          receivedOn: item.receivedOn || new Date().toISOString(),
        })),
      });
    }

    return vendor;
  }

  async updateVendor(id: string, dto: UpdateVendorDto): Promise<VendorDocument> {
    const vendor = await this.getVendorById(id);

    if (dto.name) vendor.name = dto.name;
    if (dto.email) {
      const emailLower = dto.email.toLowerCase().trim();
      if (emailLower !== vendor.email) {
        const existing = await this.vendorModel.findOne({ email: emailLower, isActive: true });
        if (existing) {
          throw new BadRequestException("Vendor with this email already exists");
        }
        vendor.email = emailLower;
      }
    }
    if (dto.phone) vendor.phone = dto.phone;
    if (dto.address) vendor.address = dto.address;
    if (dto.city) vendor.city = dto.city;
    if (dto.pinCode) vendor.pinCode = dto.pinCode;
    if (dto.category) vendor.category = dto.category;
    if (dto.suppliedProductIds) vendor.suppliedProductIds = dto.suppliedProductIds;

    return vendor.save();
  }

  async deleteVendor(id: string): Promise<void> {
    const vendor = await this.getVendorById(id);
    vendor.isActive = false;
    await vendor.save();
  }

  async getTransactions(vendorId: string, startDate?: string, endDate?: string) {
    if (!Types.ObjectId.isValid(vendorId)) {
      throw new BadRequestException("Invalid Vendor ID format");
    }

    const filter: any = { vendorId };

    if (startDate || endDate) {
      filter.receivedDate = {};
      if (startDate) {
        filter.receivedDate.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.receivedDate.$lte = new Date(endDate);
      }
    }

    return this.stockTransactionModel.find(filter).sort({ receivedDate: -1 });
  }

  async addStockTransaction(vendorId: string, dto: AddStockDto): Promise<StockTransactionDocument> {
    const vendor = await this.getVendorById(vendorId);

    const itemsWithNames: any[] = [];
    let totalAmount = 0;
    let totalQuantity = 0;
    const suppliedProductIdsSet = new Set<string>(vendor.suppliedProductIds || []);

    for (const item of dto.items) {
      if (!Types.ObjectId.isValid(item.productId)) {
        throw new BadRequestException(`Invalid product ID: ${item.productId}`);
      }

      const product = await this.productModel.findOne({ _id: item.productId, isActive: true });
      if (!product) {
        throw new NotFoundException(`Product not found with ID ${item.productId}`);
      }

      const itemTotal = item.quantity * item.price;
      totalAmount += itemTotal;
      totalQuantity += item.quantity;
      suppliedProductIdsSet.add(item.productId);

      // Push formatting details
      itemsWithNames.push({
        productId: item.productId,
        variantId: item.variantId,
        productName: product.name,
        quantity: item.quantity,
        price: item.price,
        totalAmount: itemTotal,
        receivedOn: new Date(item.receivedOn),
      });

      // Synchronize/Update Product inventory stock & costPrice
      product.stock += item.quantity;
      product.costPrice = item.price; // Update catalog cost price with last received purchase price
      product.status = resolveProductStatus(product.stock, product.lowStockThreshold);
      await product.save();
    }

    // Create the transaction record
    const transaction = new this.stockTransactionModel({
      vendorId,
      items: itemsWithNames,
      totalAmount,
      receivedDate: dto.receivedDate ? new Date(dto.receivedDate) : new Date(),
    });

    await transaction.save();

    // Update Vendor stats & supplied product array
    vendor.totalPurchaseValue += totalAmount;
    vendor.totalStockReceived += totalQuantity;
    vendor.suppliedProductIds = Array.from(suppliedProductIdsSet);
    await vendor.save();

    return transaction;
  }
}
