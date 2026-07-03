import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { CouponDiscountType } from "../schemas/coupon.schema";

export class ValidateCouponDto {
  @ApiProperty({ example: "TAYBEEN10" })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 999 })
  @IsNumber()
  @Min(0)
  orderSubtotal: number;
}

export class CreateCouponDto {
  @ApiProperty({ example: "TAYBEEN10" })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ enum: CouponDiscountType, default: CouponDiscountType.Percent })
  @IsEnum(CouponDiscountType)
  discountType: CouponDiscountType;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0)
  discountValue: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  minOrderAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxUsage?: number;
}

export class CouponValidationResponseDto {
  @ApiProperty()
  valid: boolean;

  @ApiProperty()
  code: string;

  @ApiProperty()
  discountAmount: number;

  @ApiProperty()
  message: string;
}

export class CouponResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  code: string;

  @ApiProperty({ enum: CouponDiscountType })
  discountType: CouponDiscountType;

  @ApiProperty()
  discountValue: number;

  @ApiProperty()
  isActive: boolean;

  @ApiPropertyOptional()
  expiryDate?: string;

  @ApiProperty()
  usageCount: number;

  @ApiPropertyOptional()
  maxUsage?: number;

  @ApiProperty()
  minOrderAmount: number;
}
