import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { NotFoundException } from "../../common/exceptions";
import { Coupon, CouponDiscountType, CouponDocument } from "./schemas/coupon.schema";
import { CreateCouponDto, CouponResponseDto, ValidateCouponDto } from "./dto";

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  message: string;
  coupon?: CouponDocument;
}

@Injectable()
export class CouponsService {
  constructor(@InjectModel(Coupon.name) private readonly couponModel: Model<CouponDocument>) {}

  async findAll(): Promise<CouponResponseDto[]> {
    const coupons = await this.couponModel.find().sort({ createdAt: -1 });
    return coupons.map((coupon) => this.mapCoupon(coupon));
  }

  async create(dto: CreateCouponDto): Promise<CouponResponseDto> {
    const coupon = await this.couponModel.create({
      code: dto.code.trim().toUpperCase(),
      discountType: dto.discountType,
      discountValue: dto.discountValue,
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      minOrderAmount: dto.minOrderAmount ?? 0,
      maxUsage: dto.maxUsage,
      isActive: true,
    });

    return this.mapCoupon(coupon);
  }

  async remove(id: string): Promise<CouponResponseDto> {
    const coupon = await this.couponModel.findById(id);
    if (!coupon) {
      throw new NotFoundException("Coupon");
    }

    coupon.isActive = false;
    await coupon.save();
    return this.mapCoupon(coupon);
  }

  async validate(dto: ValidateCouponDto): Promise<CouponValidationResult> {
    const code = dto.code.trim().toUpperCase();
    const coupon = await this.couponModel.findOne({ code, isActive: true });

    if (!coupon) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: "Invalid coupon code",
      };
    }

    if (coupon.expiryDate && coupon.expiryDate.getTime() < Date.now()) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: "Coupon has expired",
      };
    }

    if (coupon.maxUsage && coupon.usageCount >= coupon.maxUsage) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: "Coupon usage limit reached",
      };
    }

    if (dto.orderSubtotal < coupon.minOrderAmount) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: `Minimum order amount of ₹${coupon.minOrderAmount} required`,
      };
    }

    const discountAmount = this.calculateDiscount(coupon, dto.orderSubtotal);

    return {
      valid: true,
      code,
      discountAmount,
      message: "Coupon applied successfully",
      coupon,
    };
  }

  async applyCoupon(coupon: CouponDocument, discountAmount: number): Promise<void> {
    coupon.usageCount += 1;
    await coupon.save();
  }

  calculateDiscount(coupon: CouponDocument, subtotal: number): number {
    if (coupon.discountType === CouponDiscountType.Fixed) {
      return Math.min(coupon.discountValue, subtotal);
    }

    return Math.round(((subtotal * coupon.discountValue) / 100) * 100) / 100;
  }

  private mapCoupon(coupon: CouponDocument): CouponResponseDto {
    return {
      id: coupon._id.toString(),
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      isActive: coupon.isActive,
      expiryDate: coupon.expiryDate?.toISOString(),
      usageCount: coupon.usageCount,
      maxUsage: coupon.maxUsage,
      minOrderAmount: coupon.minOrderAmount,
    };
  }
}
