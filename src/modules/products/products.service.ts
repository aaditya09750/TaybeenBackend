import { Injectable, Logger } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model, Types } from "mongoose";
import { ConfigService } from "@nestjs/config";
import { buildPaginationMeta } from "../../common/dto";
import { ConflictException, NotFoundException } from "../../common/exceptions";
import { generateUniqueSlug } from "../../shared/utils/slug.util";
import { escapeRegex } from "../../shared/utils";
import { CreateProductDto, ProductQueryDto, UpdateProductDto, UpdateProductStockDto } from "./dto";
import { mapAdminProduct, mapStorefrontProduct } from "./mappers/product.mapper";
import { Product, ProductDocument } from "./schemas";
import { resolveProductStatus } from "./utils/product.util";
import { Order, OrderDocument } from "../orders/schemas/order.schema";
import { AuthAudience, OrderStatus } from "../../common/enums";
import { Subscriber, SubscriberDocument } from "../users/schemas/subscriber.schema";
import { User, UserDocument } from "../auth/schemas/user.schema";
import { MailService } from "../mail/mail.service";

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Subscriber.name) private readonly subscriberModel: Model<SubscriberDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly mailService: MailService,
    private readonly configService: ConfigService
  ) {}

  async findAll(query: ProductQueryDto, isAdmin = false) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const filter: FilterQuery<ProductDocument> = isAdmin ? {} : { isActive: true };

    if (query.type === "vendor") {
      filter.isVendorProduct = true;
    } else if (query.type === "all") {
      // return both, do not restrict by isVendorProduct
    } else {
      // default to admin-created products (isVendorProduct is false or not present)
      filter.isVendorProduct = { $ne: true };
    }

    if (query.category) {
      filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, "i");
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.search) {
      const searchRegex = new RegExp(escapeRegex(query.search.trim()), "i");
      filter.$or = [{ name: searchRegex }, { category: searchRegex }, { description: searchRegex }];
    }

    const sortField = query.sortBy ?? "createdAt";
    const sortDirection = query.sortOrder === "asc" ? 1 : -1;

    let products;
    let total;

    if (sortField === "totalSold") {
      const allProducts = await this.productModel.find(filter);

      const sales = await this.orderModel.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            totalSold: { $sum: "$items.quantity" },
          },
        },
      ]);

      const salesMap = new Map<string, number>();
      sales.forEach((s) => {
        if (s._id) {
          salesMap.set(s._id.toString(), s.totalSold);
        }
      });

      allProducts.sort((a, b) => {
        const soldA = salesMap.get(a._id.toString()) || 0;
        const soldB = salesMap.get(b._id.toString()) || 0;

        if (sortDirection === 1) {
          if (soldA > 0 && soldB > 0) {
            return soldA - soldB;
          }
          if (soldA > 0 && soldB === 0) {
            return -1;
          }
          if (soldA === 0 && soldB > 0) {
            return 1;
          }
          return b.createdAt.getTime() - a.createdAt.getTime();
        } else {
          if (soldA !== soldB) {
            return soldB - soldA;
          }
          return b.createdAt.getTime() - a.createdAt.getTime();
        }
      });

      total = allProducts.length;
      products = allProducts.slice(skip, skip + limit);
    } else {
      const [fetchedProducts, count] = await Promise.all([
        this.productModel
          .find(filter)
          .sort({ [sortField]: sortDirection })
          .skip(skip)
          .limit(limit),
        this.productModel.countDocuments(filter),
      ]);
      products = fetchedProducts;
      total = count;
    }

    return {
      data: isAdmin ? products.map(mapAdminProduct) : products.map(mapStorefrontProduct),
      meta: buildPaginationMeta(page, limit, total),
    };
  }

  async findOne(id: string, isAdmin = false) {
    const product = await this.findProductById(id, isAdmin);
    return isAdmin ? mapAdminProduct(product) : mapStorefrontProduct(product);
  }

  async create(dto: CreateProductDto) {
    const slug = await generateUniqueSlug(dto.name, this.productModel);
    const stock = dto.stockQuantity;
    const lowStockThreshold = 10;
    const images = dto.images ?? [];
    const primaryImage = images[0];

    try {
      const product = await this.productModel.create({
        name: dto.name.trim(),
        slug,
        category: dto.category.trim(),
        price: dto.sellingPrice,
        costPrice: dto.costPrice,
        discount: dto.discount ?? 0,
        adminProfit: dto.adminProfit ?? 0,
        stock,
        unit: dto.stockUnit.trim(),
        status: resolveProductStatus(stock, lowStockThreshold),
        image: primaryImage,
        images,
        description: dto.description?.trim() ?? "",
        benefits: dto.benefits ?? [],
        weightOptions: dto.weightOptions ?? [],
        variants: dto.variants ?? [],
        shippingCost: dto.shippingCost ?? 0,
        packagingCost: dto.packagingCost ?? 0,
        miscellaneous: dto.miscellaneous ?? 0,
        lowStockThreshold,
        badge: dto.badge,
        badgeColor: dto.badgeColor,
        isActive: true,
        isVendorProduct: dto.isVendorProduct ?? false,
        gstPercent: dto.gstPercent ?? 0,
      });

      // Dispatch newsletter announcement emails asynchronously
      const frontendUrl =
        this.configService.get<string[]>("app.corsOrigins")?.[0] ?? "http://localhost:3000";

      this.subscriberModel
        .find({ isActive: true })
        .then((subscribers) => {
          for (const sub of subscribers) {
            this.userModel
              .findOne({ email: sub.email, audience: AuthAudience.Customer })
              .then((customer) => {
                const name = customer ? customer.name : "Valued Customer";
                this.mailService
                  .sendProductAnnouncementEmail(sub.email, name, {
                    productName: product.name,
                    productDescription: product.description,
                    ctaLink: `${frontendUrl}/products`,
                  })
                  .catch((err) => {
                    this.logger.error(
                      `Failed to send product announcement email to ${sub.email}:`,
                      err
                    );
                  });
              })
              .catch((err) => {
                this.logger.error(`Failed to find user profile for subscriber ${sub.email}:`, err);
              });
          }
        })
        .catch((err) => {
          this.logger.error("Failed to fetch active subscribers for product announcement:", err);
        });

      return mapAdminProduct(product);
    } catch (err) {
      this.logger.error("Product creation failed:", err);
      throw new ConflictException("Product with this name already exists");
    }
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findProductById(id, true);

    const oldDiscount = product.discount;

    if (dto.name && dto.name.trim() !== product.name) {
      product.slug = await generateUniqueSlug(dto.name, this.productModel, id);
      product.name = dto.name.trim();
    }

    if (dto.category) product.category = dto.category.trim();
    if (dto.costPrice !== undefined) product.costPrice = dto.costPrice;
    if (dto.sellingPrice !== undefined) product.price = dto.sellingPrice;
    if (dto.discount !== undefined) product.discount = dto.discount;
    if (dto.adminProfit !== undefined) product.adminProfit = dto.adminProfit;
    if (dto.shippingCost !== undefined) product.shippingCost = dto.shippingCost;
    if (dto.packagingCost !== undefined) product.packagingCost = dto.packagingCost;
    if (dto.miscellaneous !== undefined) product.miscellaneous = dto.miscellaneous;
    if (dto.stockUnit) product.unit = dto.stockUnit.trim();
    if (dto.stockQuantity !== undefined) {
      product.stock = dto.stockQuantity;
      product.status = resolveProductStatus(product.stock, product.lowStockThreshold);
    }
    if (dto.description !== undefined) product.description = dto.description.trim();
    if (dto.benefits) product.benefits = dto.benefits;
    if (dto.images) {
      product.images = dto.images;
      product.image = dto.images[0];
    }
    if (dto.weightOptions) product.weightOptions = dto.weightOptions;
    if (dto.variants) product.variants = dto.variants as ProductDocument["variants"];
    if (dto.badge !== undefined) product.badge = dto.badge;
    if (dto.badgeColor !== undefined) product.badgeColor = dto.badgeColor;
    if (dto.isActive !== undefined) product.isActive = dto.isActive;
    if (dto.gstPercent !== undefined) product.gstPercent = dto.gstPercent;

    await product.save();

    // Trigger offer email if a discount is applied or modified and is greater than 0
    if (dto.discount !== undefined && dto.discount > 0 && dto.discount !== oldDiscount) {
      const frontendUrl =
        this.configService.get<string[]>("app.corsOrigins")?.[0] ?? "http://localhost:3000";

      this.subscriberModel
        .find({ isActive: true })
        .then(async (subscribers) => {
          const emails = subscribers.map((sub) => sub.email.toLowerCase());
          const customers = await this.userModel.find({
            email: { $in: emails },
            audience: AuthAudience.Customer,
          });
          const customerMap = new Map(customers.map((c) => [c.email.toLowerCase(), c.name]));

          for (const sub of subscribers) {
            const name = customerMap.get(sub.email.toLowerCase()) ?? "Valued Customer";
            const originalPrice = product.price;
            const discountedPrice = Math.round(originalPrice * (1 - product.discount / 100));

            this.mailService
              .sendOfferEmail(sub.email, {
                name,
                offerTitle: `Special Discount on ${product.name}!`,
                offerSubtitle: `Save ${product.discount}% off today!`,
                offerDescription: `Enjoy a special ${product.discount}% discount on our premium dates: <strong>${product.name}</strong>.<br/><br/>Now available for only ₹${discountedPrice} (was ₹${originalPrice}).<br/><br/>${product.description}`,
                validUntil: "limited time",
                ctaLink: `${frontendUrl}/products`,
              })
              .catch((err) => {
                this.logger.error(`Failed to send offer/discount email to ${sub.email}:`, err);
              });
          }
        })
        .catch((err) => {
          this.logger.error("Failed to fetch active subscribers for product discount offer:", err);
        });
    }

    return mapAdminProduct(product);
  }

  async remove(id: string) {
    const product = await this.findProductById(id, true);

    const activeOrder = await this.orderModel.findOne({
      "items.productId": { $in: [product._id.toString(), product._id] },
      status: { $nin: [OrderStatus.Completed, OrderStatus.Cancelled] },
    });

    if (activeOrder) {
      throw new ConflictException("Complete the order first");
    }

    product.isActive = false;
    await product.save();
    return mapAdminProduct(product);
  }

  async updateStock(id: string, dto: UpdateProductStockDto) {
    const product = await this.findProductById(id, true);

    product.stock = dto.stock;

    if (dto.lowStockThreshold !== undefined) {
      product.lowStockThreshold = dto.lowStockThreshold;
    }

    product.status = resolveProductStatus(product.stock, product.lowStockThreshold);
    await product.save();

    return mapAdminProduct(product);
  }

  private async findProductById(id: string, allowInactive: boolean): Promise<ProductDocument> {
    const isObjectId = Types.ObjectId.isValid(id);
    const filter: FilterQuery<ProductDocument> = isObjectId ? { _id: id } : { slug: id };

    if (!allowInactive) {
      filter.isActive = true;
    }

    const product = await this.productModel.findOne(filter);

    if (!product) {
      throw new NotFoundException("Product");
    }

    return product;
  }
}
