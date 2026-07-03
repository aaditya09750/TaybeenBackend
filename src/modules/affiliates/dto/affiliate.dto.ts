import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";
import { AffiliateStatus } from "../../../common/enums";
import { CouponDiscountType } from "../../coupons/schemas/coupon.schema";

export class ApplyAffiliateDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  occupation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  whyJoin?: string;
}

export class UpdateAffiliateStatusDto {
  @ApiProperty({ enum: AffiliateStatus })
  @IsEnum(AffiliateStatus)
  status: AffiliateStatus;
}

export class GenerateAffiliateCouponDto {
  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  discountValue?: number;

  @ApiPropertyOptional({ enum: CouponDiscountType, default: CouponDiscountType.Percent })
  @IsOptional()
  @IsEnum(CouponDiscountType)
  discountType?: CouponDiscountType;

  @ApiPropertyOptional({ description: "Custom coupon code prefix or full code" })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  expiryDate?: string;
}

export class AffiliateResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  initial: string;

  @ApiProperty()
  requestedDate: string;

  @ApiPropertyOptional()
  joinedDate?: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  phone: string;

  @ApiProperty()
  couponCode: string;

  @ApiProperty()
  salesAmount: number;

  @ApiProperty()
  ordersCount: number;

  @ApiProperty()
  commissionRate: number;

  @ApiProperty()
  totalCommission: number;

  @ApiProperty({ enum: AffiliateStatus })
  status: AffiliateStatus;

  @ApiPropertyOptional()
  city?: string;

  @ApiPropertyOptional()
  occupation?: string;

  @ApiPropertyOptional()
  whyJoin?: string;

  @ApiPropertyOptional()
  discountOffered?: string;

  @ApiPropertyOptional()
  couponStatus?: string;

  @ApiPropertyOptional()
  refLink?: string;

  @ApiPropertyOptional()
  couponExpiryDate?: string;
}

export class PartnersKpisResponseDto {
  @ApiProperty()
  totalAffiliates: number;

  @ApiProperty()
  totalAffiliatesSub: string;

  @ApiProperty()
  verifiedCount: number;

  @ApiProperty()
  verifiedPercentText: string;

  @ApiProperty()
  pendingCount: number;

  @ApiProperty()
  totalSalesCount: number;
}
