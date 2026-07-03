import { Injectable, Logger } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AffiliateStatus, CouponStatus } from "../../common/enums";
import { BusinessException, NotFoundException } from "../../common/exceptions";
import { Coupon, CouponDiscountType, CouponDocument } from "../coupons/schemas/coupon.schema";
import { Order, OrderDocument } from "../orders/schemas/order.schema";
import { NotificationsService } from "../notifications/notifications.service";
import { MailService } from "../mail/mail.service";
import {
  ApplyAffiliateDto,
  GenerateAffiliateCouponDto,
  PartnersKpisResponseDto,
  UpdateAffiliateStatusDto,
} from "./dto";
import { buildAffiliateCouponCode, mapAffiliate } from "./mappers/affiliate.mapper";
import { Affiliate, AffiliateDocument } from "./schemas";

@Injectable()
export class AffiliatesService {
  private readonly logger = new Logger(AffiliatesService.name);

  constructor(
    @InjectModel(Affiliate.name) private readonly affiliateModel: Model<AffiliateDocument>,
    @InjectModel(Coupon.name) private readonly couponModel: Model<CouponDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    private readonly notificationsService: NotificationsService,
    private readonly mailService: MailService
  ) {}

  async findAll() {
    const affiliates = await this.affiliateModel.find().sort({ requestedDate: -1 });
    const kpis = await this.getPartnersKpis();

    return {
      data: affiliates.map(mapAffiliate),
      kpis,
    };
  }

  async apply(dto: ApplyAffiliateDto, userId?: string) {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.affiliateModel.findOne({
      email,
      status: { $in: [AffiliateStatus.Pending, AffiliateStatus.Approved] },
    });

    if (existing) {
      throw new BusinessException("An affiliate application already exists for this email");
    }

    const affiliate = await this.affiliateModel.create({
      userId,
      name: dto.name.trim(),
      email,
      phone: dto.phone.trim(),
      city: dto.city?.trim(),
      occupation: dto.occupation?.trim(),
      whyJoin: dto.whyJoin?.trim(),
      status: AffiliateStatus.Pending,
      requestedDate: new Date(),
    });

    await this.notificationsService.create({
      type: "partner",
      title: "New affiliate application",
      message: `${affiliate.name} applied to join the partners program`,
    });

    return mapAffiliate(affiliate);
  }

  async getDashboard(userId?: string, userEmail?: string) {
    if (!userId && !userEmail) {
      throw new BusinessException("Authentication required");
    }

    const affiliate = await this.affiliateModel.findOne({
      $or: [
        ...(userId ? [{ userId }] : []),
        ...(userEmail ? [{ email: userEmail.toLowerCase() }] : []),
      ],
    });

    if (!affiliate) {
      return null;
    }

    const mapped = mapAffiliate(affiliate);

    const codes = [affiliate.couponCode, affiliate.expiredCouponCode].filter(
      (c) => c && c !== "Not generated" && c !== "-"
    );
    const orders =
      codes.length > 0
        ? await this.orderModel.find({ couponCode: { $in: codes } }).sort({ createdAt: -1 })
        : [];

    return {
      ...mapped,
      orders,
    };
  }

  async generateCoupon(id: string, dto: GenerateAffiliateCouponDto) {
    const affiliate = await this.findAffiliateById(id);

    if (affiliate.status !== AffiliateStatus.Approved) {
      throw new BusinessException("Affiliate must be approved before generating a coupon");
    }

    const discountValue = dto.discountValue ?? 10;
    const discountType = dto.discountType ?? CouponDiscountType.Percent;
    const code = buildAffiliateCouponCode(affiliate.name, discountValue, dto.code);
    const existingCode = await this.couponModel.findOne({ code });

    if (existingCode) {
      throw new BusinessException("Coupon code already exists");
    }

    if (affiliate.couponId) {
      await this.couponModel.findByIdAndUpdate(affiliate.couponId, { isActive: false });
      affiliate.expiredCouponCode = affiliate.couponCode;
      affiliate.expiredCouponDiscount = affiliate.discountOffered;
      affiliate.expiredCouponExpiryDate = affiliate.couponExpiryDate;
    }

    const expiryDate = dto.expiryDate ? new Date(dto.expiryDate) : undefined;
    const coupon = await this.couponModel.create({
      code,
      discountType,
      discountValue,
      expiryDate,
      affiliateId: affiliate._id.toString(),
      isActive: true,
    });

    affiliate.couponId = coupon._id.toString();
    affiliate.couponCode = code;
    affiliate.couponStatus = CouponStatus.Active;
    affiliate.couponExpiryDate = expiryDate;
    affiliate.discountOffered =
      discountType === CouponDiscountType.Percent
        ? `${discountValue}% off`
        : `₹${discountValue} off`;
    affiliate.refLink = code;
    await affiliate.save();

    this.mailService
      .sendAffiliateApprovedEmail(affiliate.email, affiliate.name, code)
      .catch((err) => {
        this.logger.error(`Failed to send affiliate approved email to ${affiliate.email}:`, err);
      });

    return mapAffiliate(affiliate);
  }

  async updateStatus(id: string, dto: UpdateAffiliateStatusDto) {
    const affiliate = await this.findAffiliateById(id);
    affiliate.status = dto.status;

    if (dto.status === AffiliateStatus.Approved && !affiliate.joinedDate) {
      affiliate.joinedDate = new Date();
    }

    if (dto.status === AffiliateStatus.Expired && affiliate.couponId) {
      await this.couponModel.findByIdAndUpdate(affiliate.couponId, { isActive: false });
      affiliate.couponStatus = CouponStatus.Expired;
    }

    await affiliate.save();

    if (dto.status === AffiliateStatus.Rejected) {
      this.mailService.sendAffiliateRejectedEmail(affiliate.email, affiliate.name).catch((err) => {
        this.logger.error(`Failed to send affiliate rejected email to ${affiliate.email}:`, err);
      });
    }

    return mapAffiliate(affiliate);
  }

  async removeCoupon(id: string) {
    const affiliate = await this.findAffiliateById(id);

    if (affiliate.couponId) {
      await this.couponModel.findByIdAndUpdate(affiliate.couponId, { isActive: false });
      affiliate.expiredCouponCode = affiliate.couponCode;
      affiliate.expiredCouponDiscount = affiliate.discountOffered;
      affiliate.expiredCouponExpiryDate = affiliate.couponExpiryDate;
    }

    affiliate.couponId = undefined;
    affiliate.couponCode = "Not generated";
    affiliate.couponStatus = CouponStatus.None;
    affiliate.couponExpiryDate = undefined;
    affiliate.discountOffered = undefined;
    affiliate.refLink = undefined;
    await affiliate.save();

    return mapAffiliate(affiliate);
  }

  async deleteAffiliate(id: string) {
    const affiliate = await this.findAffiliateById(id);
    if (affiliate.couponId) {
      await this.couponModel.findByIdAndUpdate(affiliate.couponId, { isActive: false });
    }
    await this.affiliateModel.findByIdAndDelete(id);
    return mapAffiliate(affiliate);
  }

  async recordSale(affiliateId: string, orderTotal: number): Promise<void> {
    const affiliate = await this.affiliateModel.findById(affiliateId);
    if (!affiliate) {
      return;
    }

    affiliate.ordersCount += 1;
    affiliate.salesAmount = (affiliate.salesAmount < 0 ? 0 : affiliate.salesAmount) + orderTotal;

    const commissionRate = affiliate.commissionRate ?? 10;
    const earned = Math.round(orderTotal * (commissionRate / 100) * 100) / 100;
    affiliate.totalCommission = (affiliate.totalCommission ?? 0) + earned;

    await affiliate.save();
  }

  async findOne(id: string) {
    const affiliate = await this.findAffiliateById(id);
    const mapped = mapAffiliate(affiliate);

    const codes = [affiliate.couponCode, affiliate.expiredCouponCode].filter(
      (c) => c && c !== "Not generated" && c !== "-"
    );

    // Dynamic aggregation over orders for this affiliate
    const stats = await this.orderModel.aggregate([
      { $match: { couponCode: { $in: codes }, status: { $ne: "Cancelled" } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$total" },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    const totalRevenue = stats[0]?.totalRevenue ?? 0;
    const totalOrders = stats[0]?.totalOrders ?? 0;
    const avgOrderValue =
      totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0;

    // Dynamic commission calculation based on actual orders
    const commissionRate = affiliate.commissionRate ?? 10;
    const totalCommission = Math.round(totalRevenue * (commissionRate / 100) * 100) / 100;

    // Active codes count
    const activeCodesCount = affiliate.couponStatus === CouponStatus.Active ? 1 : 0;

    return {
      partner: {
        ...mapped,
        salesAmount: totalRevenue,
        ordersCount: totalOrders,
        totalCommission,
      },
      stats: {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        activeCodesCount,
      },
    };
  }

  private async findAffiliateById(id: string): Promise<AffiliateDocument> {
    const affiliate = await this.affiliateModel.findById(id);
    if (!affiliate) {
      throw new NotFoundException("Affiliate");
    }
    return affiliate;
  }

  private async getPartnersKpis(): Promise<PartnersKpisResponseDto> {
    const [stats] = await this.affiliateModel.aggregate<{
      totalAffiliates: number;
      verifiedCount: number;
      pendingCount: number;
      totalSalesCount: number;
    }>([
      {
        $group: {
          _id: null,
          totalAffiliates: { $sum: 1 },
          verifiedCount: {
            $sum: { $cond: [{ $eq: ["$status", AffiliateStatus.Approved] }, 1, 0] },
          },
          pendingCount: {
            $sum: { $cond: [{ $eq: ["$status", AffiliateStatus.Pending] }, 1, 0] },
          },
          totalSalesCount: { $sum: "$ordersCount" },
        },
      },
    ]);

    const totalAffiliates = stats?.totalAffiliates ?? 0;
    const verifiedCount = stats?.verifiedCount ?? 0;
    const verifiedPercent =
      totalAffiliates > 0 ? Math.round((verifiedCount / totalAffiliates) * 100) : 0;

    return {
      totalAffiliates,
      totalAffiliatesSub: `${verifiedCount} verified partners`,
      verifiedCount,
      verifiedPercentText: `${verifiedPercent}% verified`,
      pendingCount: stats?.pendingCount ?? 0,
      totalSalesCount: stats?.totalSalesCount ?? 0,
    };
  }
}
