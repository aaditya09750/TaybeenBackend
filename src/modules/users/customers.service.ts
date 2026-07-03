import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model, Types } from "mongoose";
import { buildPaginationMeta } from "../../common/dto";
import { AuthAudience } from "../../common/enums";
import { NotFoundException } from "../../common/exceptions";
import { User, UserDocument } from "../auth/schemas/user.schema";
import { Subscriber, SubscriberDocument } from "./schemas/subscriber.schema";
import { Order, OrderDocument } from "../orders/schemas/order.schema";
import { OrderItem } from "../orders/schemas/order-item.schema";
import { Product, ProductDocument } from "../products/schemas/product.schema";
import { OrderStatus } from "../../common/enums";
import { MailService } from "../mail/mail.service";
import {
  CustomerQueryDto,
  CustomersKpisResponseDto,
  UpdateCustomerBillingDto,
  UpdateCustomerProfileDto,
  SubscribeNewsletterDto,
} from "./dto";
import { mapAddressInputToSchema } from "./mappers/address.mapper";
import { mapCustomerResponse } from "./mappers/customer.mapper";

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Subscriber.name) private readonly subscriberModel: Model<SubscriberDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    private readonly mailService: MailService
  ) {}

  async subscribeNewsletter(dto: SubscribeNewsletterDto) {
    const email = dto.email.toLowerCase().trim();

    let subscriber = await this.subscriberModel.findOne({ email });

    if (subscriber && subscriber.isActive) {
      return {
        success: true,
        message: "You are already subscribed to our newsletter!",
      };
    }

    const customer = await this.userModel.findOne({ email, audience: AuthAudience.Customer });
    const name = customer ? customer.name : "Valued Customer";

    if (subscriber) {
      subscriber.isActive = true;
      await subscriber.save();
    } else {
      subscriber = await this.subscriberModel.create({
        email,
        isActive: true,
      });
    }

    // Send welcome email asynchronously
    this.mailService.sendWelcomeEmail(email, name).catch((err) => {
      console.error(`Failed to send welcome email to ${email}:`, err);
    });

    return {
      success: true,
      message: "Subscribed successfully! A welcome email has been sent.",
    };
  }

  async findAll(query: CustomerQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const filter: FilterQuery<UserDocument> = {
      audience: AuthAudience.Customer,
    };

    if (query.segment) {
      filter.segment = query.segment;
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), "i");
      filter.$or = [{ name: searchRegex }, { email: searchRegex }, { phone: searchRegex }];
    }

    const sortField = query.sortBy ?? "createdAt";
    const sortDirection = query.sortOrder === "asc" ? 1 : -1;

    const [customers, total, kpis] = await Promise.all([
      this.userModel
        .find(filter)
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(limit),
      this.userModel.countDocuments(filter),
      this.getKpis(),
    ]);

    return {
      data: customers.map(mapCustomerResponse),
      meta: buildPaginationMeta(page, limit, total),
      kpis,
    };
  }

  async findOne(id: string, allowInactive = true) {
    const customer = await this.findCustomerById(id, allowInactive);
    return mapCustomerResponse(customer);
  }

  async updateProfile(userId: string, dto: UpdateCustomerProfileDto) {
    const customer = await this.findCustomerById(userId, false);

    customer.name = dto.name.trim();
    customer.phone = dto.phone.trim();
    if (dto.avatarUrl !== undefined) {
      customer.avatarUrl = dto.avatarUrl;
    }
    await customer.save();

    return mapCustomerResponse(customer);
  }

  async updateBilling(userId: string, dto: UpdateCustomerBillingDto) {
    const customer = await this.findCustomerById(userId, false);

    customer.billingAddress = mapAddressInputToSchema(dto.billingAddress);

    if (dto.shippingAddress) {
      customer.shippingAddress = mapAddressInputToSchema(dto.shippingAddress);
    } else {
      customer.shippingAddress = customer.billingAddress;
    }

    await customer.save();

    return mapCustomerResponse(customer);
  }

  async remove(id: string) {
    const customer = await this.findCustomerById(id, true);
    customer.isActive = false;
    await customer.save();
    return mapCustomerResponse(customer);
  }

  async enable(id: string) {
    const customer = await this.findCustomerById(id, true);
    customer.isActive = true;
    await customer.save();
    return mapCustomerResponse(customer);
  }

  private async findCustomerById(id: string, allowInactive = false): Promise<UserDocument> {
    const filter: FilterQuery<UserDocument> = {
      _id: id,
      audience: AuthAudience.Customer,
    };

    if (!allowInactive) {
      filter.isActive = true;
    }

    const customer = await this.userModel.findOne(filter);

    if (!customer) {
      throw new NotFoundException("Customer");
    }

    return customer;
  }

  private async calculateAdminProfit(): Promise<number> {
    const orders = await this.orderModel.find({
      status: { $ne: OrderStatus.Cancelled },
    });

    const productIds = new Set<string>();
    orders.forEach((o: OrderDocument) => {
      o.items?.forEach((item: OrderItem) => {
        if (item.productId && Types.ObjectId.isValid(item.productId.toString())) {
          productIds.add(item.productId.toString());
        }
      });
    });

    if (productIds.size === 0) return 0;

    const products = await this.productModel.find({
      _id: { $in: Array.from(productIds) },
    });

    const profitMap = new Map<string, number>();
    products.forEach((p) => {
      profitMap.set(p._id.toString(), p.adminProfit ?? 0);
    });

    let totalProfit = 0;
    orders.forEach((o: OrderDocument) => {
      o.items?.forEach((item: OrderItem) => {
        if (item.productId) {
          const adminProfitP = profitMap.get(item.productId.toString()) ?? 0;
          if (adminProfitP > 0) {
            const itemTotal = (item.price ?? 0) * (item.quantity ?? 0);
            totalProfit += itemTotal * (adminProfitP / (100 + adminProfitP));
          }
        }
      });
    });

    return totalProfit;
  }

  private async getKpis(): Promise<CustomersKpisResponseDto> {
    const [result, totalRevenue] = await Promise.all([
      this.userModel.aggregate<{
        totalCustomers: number;
        totalOrders: number;
      }>([
        { $match: { audience: AuthAudience.Customer, isActive: true } },
        {
          $group: {
            _id: null,
            totalCustomers: { $sum: 1 },
            totalOrders: { $sum: "$ordersCount" },
          },
        },
      ]),
      this.calculateAdminProfit(),
    ]);

    const stats = result[0];

    return {
      totalCustomers: stats?.totalCustomers ?? 0,
      totalOrders: stats?.totalOrders ?? 0,
      totalRevenue,
    };
  }
}
