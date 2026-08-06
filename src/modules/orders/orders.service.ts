import { Injectable, Logger } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model, Types } from "mongoose";
import { buildPaginationMeta } from "../../common/dto";
import { AuthAudience, OrderStatus, PaymentMethod, PaymentStatus } from "../../common/enums";
import {
  BusinessException,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions";
import { User, UserDocument } from "../auth/schemas/user.schema";
import { CouponsService } from "../coupons/coupons.service";
import { AffiliatesService } from "../affiliates/affiliates.service";
import { Product, ProductDocument } from "../products/schemas/product.schema";
import { resolveProductStatus } from "../products/utils/product.util";
import { mapAddressInputToSchema } from "../users/mappers/address.mapper";
import {
  CreateOrderDto,
  OrderQueryDto,
  OrdersKpisResponseDto,
  UpdateOrderStatusDto,
  UpdateOrderCommissionStatusDto,
  BulkPayCommissionsDto,
} from "./dto";
import { mapAdminOrder, mapCustomerOrder } from "./mappers/order.mapper";
import { Order, OrderDocument } from "./schemas";
import { OrderItem } from "./schemas/order-item.schema";
import { DEFAULT_GST_PERCENT, DEFAULT_SHIPPING_COST, generateOrderHexId } from "./utils/order.util";
import {
  CustomizationSettings,
  CustomizationDocument,
  CUSTOMIZATION_KEY,
} from "../customization/schemas/customization.schema";
import { MailService } from "../mail/mail.service";

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(CustomizationSettings.name)
    private readonly customizationModel: Model<CustomizationDocument>,
    private readonly couponsService: CouponsService,
    private readonly affiliatesService: AffiliatesService,
    private readonly mailService: MailService
  ) {}

  async findAll(query: OrderQueryDto, userId?: string, isAdmin = false) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const filter: FilterQuery<OrderDocument> = {};

    if (isAdmin) {
      if (query.status) filter.status = query.status;
      if (query.paymentMethod) filter.paymentMethod = query.paymentMethod;
      if (query.couponCode) filter.couponCode = query.couponCode;
      if (query.commissionStatus) filter.commissionStatus = query.commissionStatus;
      if (query.payoutStartDate || query.payoutEndDate) {
        filter.createdAt = {};
        if (query.payoutStartDate) {
          filter.createdAt.$gte = new Date(query.payoutStartDate);
        }
        if (query.payoutEndDate) {
          const endDate = new Date(query.payoutEndDate);
          endDate.setHours(23, 59, 59, 999);
          filter.createdAt.$lte = endDate;
        }
      }
      if (query.priceRange) {
        if (query.priceRange === "under500") {
          filter.total = { $lt: 500 };
        } else if (query.priceRange === "500to750") {
          filter.total = { $gte: 500, $lte: 750 };
        } else if (query.priceRange === "above750") {
          filter.total = { $gt: 750 };
        }
      }
      if (query.search) {
        const searchRegex = new RegExp(query.search.trim(), "i");
        filter.$or = [
          { hexId: searchRegex },
          { customerName: searchRegex },
          { customerEmail: searchRegex },
          { customerPhone: searchRegex },
        ];
      }
    } else if (userId) {
      filter.userId = userId;
    } else {
      throw new UnauthorizedException("Authentication required to view orders");
    }

    const sortDirection = query.sortOrder === "asc" ? 1 : -1;

    const [orders, total, kpis] = await Promise.all([
      this.orderModel.find(filter).sort({ createdAt: sortDirection }).skip(skip).limit(limit),
      this.orderModel.countDocuments(filter),
      isAdmin ? this.getAdminKpis() : undefined,
    ]);

    return {
      data: isAdmin ? orders.map(mapAdminOrder) : orders.map(mapCustomerOrder),
      meta: buildPaginationMeta(page, limit, total),
      ...(kpis ? { kpis } : {}),
    };
  }

  async exportCsv(query: OrderQueryDto): Promise<string> {
    const filter: FilterQuery<OrderDocument> = {};

    if (query.status) filter.status = query.status;
    if (query.paymentMethod) filter.paymentMethod = query.paymentMethod;
    if (query.category && query.category !== "All") {
      const productsInCategory = await this.productModel.find(
        { category: new RegExp(`^${query.category.trim()}$`, "i") },
        "_id name"
      );
      const productNames = new Set(productsInCategory.map((p) => p.name.toLowerCase().trim()));
      const productIds = new Set(productsInCategory.map((p) => p.id.toString()));
      filter.$or = [
        { "items.productId": { $in: Array.from(productIds) } },
        { "items.name": { $in: Array.from(productNames) } },
      ];
    }
    if (query.priceRange) {
      if (query.priceRange === "under500") {
        filter.total = { $lt: 500 };
      } else if (query.priceRange === "500to750") {
        filter.total = { $gte: 500, $lte: 750 };
      } else if (query.priceRange === "above750") {
        filter.total = { $gt: 750 };
      }
    }
    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { hexId: searchRegex },
        { customerName: searchRegex },
        { customerEmail: searchRegex },
        { customerPhone: searchRegex },
      ];
    }

    const sortDirection = query.sortOrder === "asc" ? 1 : -1;
    const orders = await this.orderModel.find(filter).sort({ createdAt: sortDirection });

    const csvHeaders = [
      "Order ID",
      "Customer Name",
      "Customer Email",
      "Date",
      "Payment Method",
      "Order Status",
      "Total Amount (₹)",
      "Payment Status",
    ];
    const csvRows = orders.map((order) => {
      const formattedDate = order.createdAt
        ? new Date(order.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "";

      const escape = (val: string | number | boolean | null | undefined) => {
        if (val === undefined || val === null) return '""';
        const str = String(val);
        const escaped = str.replace(/"/g, '""');
        return `"${escaped}"`;
      };

      return [
        escape(`#${order.hexId}`),
        escape(order.customerName),
        escape(order.customerEmail),
        escape(formattedDate),
        escape(order.paymentMethod),
        escape(order.status),
        escape(order.total),
        escape(order.paymentStatus),
      ].join(",");
    });

    return [csvHeaders.map((h) => `"${h}"`).join(","), ...csvRows].join("\n");
  }

  async findOne(id: string, userId?: string, isAdmin = false) {
    const order = await this.findOrderById(id);

    if (!isAdmin && order.userId !== userId) {
      throw new NotFoundException("Order");
    }

    return isAdmin ? mapAdminOrder(order) : mapCustomerOrder(order);
  }

  async create(dto: CreateOrderDto, userId?: string, userEmail?: string) {
    if (!userId) {
      throw new UnauthorizedException("User authentication is required for checkout");
    }

    const orderItems: OrderItem[] = [];
    let subtotal = 0;

    for (const item of dto.items) {
      const isObjectId = Types.ObjectId.isValid(item.productId);
      const product = await this.productModel.findOne({
        ...(isObjectId ? { _id: item.productId } : { slug: item.productId }),
        isActive: true,
      });

      if (!product) {
        throw new BusinessException(`Product not found: ${item.productId}`);
      }

      if (product.stock < item.quantity) {
        throw new BusinessException(`Insufficient stock for ${product.name}`);
      }

      const variant = item.variantSku
        ? product.variants?.find((entry) => entry.sku === item.variantSku)
        : undefined;

      let unitPrice = variant?.price ?? product.price;
      if (!variant && item.weight) {
        const baseWeight = product.weightOptions?.[0] ?? product.unit;
        unitPrice = getPriceForWeight(item.weight, baseWeight, product.price);
      }
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;

      orderItems.push({
        productId: product._id.toString(),
        name: product.name,
        quantity: item.quantity,
        price: unitPrice,
        image: product.image ?? product.images?.[0] ?? "",
        weight: item.weight ?? variant?.weight ?? product.weightOptions?.[0],
        sku: variant?.sku,
        gstPercent: product.gstPercent ?? 0,
      });

      product.stock -= item.quantity;
      product.status = resolveProductStatus(product.stock, product.lowStockThreshold);
      await product.save();
    }

    let discount = 0;
    let couponCode: string | undefined;
    let affiliateId: string | undefined;

    if (dto.couponCode) {
      const validation = await this.couponsService.validate({
        code: dto.couponCode,
        orderSubtotal: subtotal,
      });

      if (!validation.valid || !validation.coupon) {
        throw new BusinessException(validation.message);
      }

      discount = validation.discountAmount;
      couponCode = validation.code;
      affiliateId = validation.coupon.affiliateId;
      const isCod = dto.paymentMethod === PaymentMethod.CashOnDelivery;
      if (isCod) {
        await this.couponsService.applyCoupon(validation.coupon, discount);
      }
    }

    const discountedSubtotal = Math.max(subtotal - discount, 0);

    const settings = await this.customizationModel.findOne({ key: CUSTOMIZATION_KEY });
    const deliverySettings = settings?.delivery ?? {};

    const shippingThreshold = deliverySettings.maximumAmount
      ? parseFloat(deliverySettings.maximumAmount as string)
      : 500;
    const shipping =
      discountedSubtotal >= shippingThreshold
        ? 0
        : deliverySettings.deliveryCharges
          ? parseFloat(deliverySettings.deliveryCharges as string)
          : DEFAULT_SHIPPING_COST;

    const discountRatio = subtotal > 0 ? discountedSubtotal / subtotal : 0;
    let tax = 0;
    for (const item of orderItems) {
      const itemGst = item.gstPercent ?? 0;
      const itemTotal = item.price * item.quantity;
      const taxableItemAmount = itemTotal * discountRatio;
      tax += (taxableItemAmount * itemGst) / 100;
    }
    tax = Math.round(tax * 100) / 100;
    const total = Math.round((discountedSubtotal + shipping + tax) * 100) / 100;

    const shippingAddress = mapAddressInputToSchema(dto.shippingAddress);
    const billingAddress = dto.billingAddress
      ? mapAddressInputToSchema(dto.billingAddress)
      : shippingAddress;

    const customerName = `${shippingAddress.firstName} ${shippingAddress.lastName}`.trim();
    const customerEmail = (
      userEmail ??
      dto.customerEmail ??
      dto.shippingAddress.email ??
      shippingAddress.email ??
      ""
    ).toLowerCase();

    const hexId = await generateOrderHexId(this.orderModel);

    const paymentStatus =
      dto.paymentMethod === PaymentMethod.CashOnDelivery
        ? PaymentStatus.Pending
        : PaymentStatus.Pending;

    const order = await this.orderModel.create({
      hexId,
      userId,
      customerName,
      customerEmail,
      customerPhone: shippingAddress.phone,
      status: OrderStatus.Pending,
      paymentMethod: dto.paymentMethod,
      paymentStatus,
      items: orderItems,
      itemsCount: orderItems.reduce((count, entry) => count + entry.quantity, 0),
      subtotal,
      discount,
      shipping,
      tax,
      total,
      couponCode,
      giftMessage: dto.giftMessage,
      shippingAddress,
      billingAddress,
    });

    if (userId) {
      await this.userModel.updateOne(
        { _id: userId, audience: AuthAudience.Customer },
        {
          $inc: {
            ordersCount: 1,
            totalSpent: total,
          },
          $set: {
            shippingAddress,
            billingAddress,
            phone: shippingAddress.phone,
          },
        }
      );
    }

    const isCod = dto.paymentMethod === PaymentMethod.CashOnDelivery;

    if (isCod) {
      if (affiliateId) {
        await this.affiliatesService.recordSale(affiliateId, total);
      }

      this.mailService
        .sendOrderConfirmationEmail(
          customerEmail,
          customerName,
          hexId,
          total,
          orderItems.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          }))
        )
        .catch((err) => {
          this.logger.error(`Failed to send order confirmation email for #${hexId}:`, err);
        });

      this.mailService
        .sendNewOrderAdminNotification(
          hexId,
          customerName,
          customerEmail,
          total,
          orderItems.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          }))
        )
        .catch((err) => {
          this.logger.error(`Failed to send new order admin notification for #${hexId}:`, err);
        });
    }

    return mapCustomerOrder(order);
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = await this.findOrderById(id);
    order.status = dto.status;

    if (dto.status === OrderStatus.Completed && order.paymentStatus === PaymentStatus.Pending) {
      order.paymentStatus =
        order.paymentMethod === PaymentMethod.CashOnDelivery
          ? PaymentStatus.Captured
          : order.paymentStatus;
    }

    if (dto.status === OrderStatus.Cancelled) {
      await this.restoreStock(order);
    }

    await order.save();
    return mapAdminOrder(order);
  }

  private async restoreStock(order: OrderDocument): Promise<void> {
    for (const item of order.items) {
      if (!item.productId) continue;

      const product = await this.productModel.findById(item.productId);
      if (!product) continue;

      product.stock += item.quantity;
      product.status = resolveProductStatus(product.stock, product.lowStockThreshold);
      await product.save();
    }
  }

  private async findOrderById(id: string): Promise<OrderDocument> {
    const order = await this.orderModel.findById(id);
    if (!order) {
      throw new NotFoundException("Order");
    }
    return order;
  }

  private async getAdminKpis(): Promise<OrdersKpisResponseDto> {
    const [stats] = await this.orderModel.aggregate<{
      totalOrders: number;
      pendingCount: number;
      completedCount: number;
      revenueTotal: number;
    }>([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          pendingCount: {
            $sum: {
              $cond: [{ $in: ["$status", [OrderStatus.Pending, OrderStatus.Processing]] }, 1, 0],
            },
          },
          completedCount: {
            $sum: { $cond: [{ $eq: ["$status", OrderStatus.Completed] }, 1, 0] },
          },
          revenueTotal: {
            $sum: {
              $cond: [{ $ne: ["$status", OrderStatus.Cancelled] }, "$total", 0],
            },
          },
        },
      },
    ]);

    return {
      totalOrders: stats?.totalOrders ?? 0,
      pendingCount: stats?.pendingCount ?? 0,
      completedCount: stats?.completedCount ?? 0,
      revenueTotal: stats?.revenueTotal ?? 0,
    };
  }

  async updateCommissionStatus(id: string, dto: UpdateOrderCommissionStatusDto) {
    const order = await this.orderModel.findById(id);
    if (!order) {
      throw new NotFoundException("Order");
    }
    order.commissionStatus = dto.commissionStatus;
    await order.save();
    return mapAdminOrder(order);
  }

  async bulkPayCommissions(dto: BulkPayCommissionsDto) {
    const filter: any = {
      couponCode: dto.couponCode,
      commissionStatus: "Pending",
    };

    if (dto.startDate || dto.endDate) {
      filter.createdAt = {};
      if (dto.startDate) {
        filter.createdAt.$gte = new Date(dto.startDate);
      }
      if (dto.endDate) {
        const endDate = new Date(dto.endDate);
        endDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = endDate;
      }
    }

    const result = await this.orderModel.updateMany(filter, {
      $set: { commissionStatus: "Paid" },
    });

    return {
      success: true,
      modifiedCount: result.modifiedCount,
    };
  }
}

function getWeightInGrams(weightStr: string): number {
  if (!weightStr) return 0;
  const clean = weightStr.toLowerCase().replace(/\s+/g, "");
  const value = parseFloat(clean);
  if (isNaN(value)) return 0;
  if (clean.includes("kg")) {
    return value * 1000;
  }
  return value;
}

function getPriceForWeight(option: string, baseWeight: string, basePrice: number): number {
  const optionWeight = getWeightInGrams(option);
  const baseWeightInGrams = getWeightInGrams(baseWeight);
  if (optionWeight === 0 || baseWeightInGrams === 0) return basePrice;

  const ratio = optionWeight / baseWeightInGrams;
  return Math.round(basePrice * ratio);
}
