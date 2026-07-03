import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ProductStatus } from "../../../common/enums";

export class ProductVariantResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  sku: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  stock: number;

  @ApiPropertyOptional()
  weight?: string;
}

export class AdminProductResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  category: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  costPrice: number;

  @ApiProperty()
  discount: number;

  @ApiProperty()
  profitPercent: number;

  @ApiProperty()
  adminProfit: number;

  @ApiPropertyOptional()
  originalPrice?: number;

  @ApiPropertyOptional()
  shippingCost?: number;

  @ApiPropertyOptional()
  packagingCost?: number;

  @ApiPropertyOptional()
  miscellaneous?: number;

  @ApiProperty()
  stock: number;

  @ApiProperty()
  unit: string;

  @ApiProperty({ enum: ProductStatus })
  status: ProductStatus;

  @ApiPropertyOptional()
  image?: string;

  @ApiProperty({ type: [String] })
  images: string[];

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty({ type: [String] })
  benefits: string[];

  @ApiProperty()
  isActive: boolean;

  @ApiPropertyOptional()
  weight?: string;

  @ApiPropertyOptional({ type: [String] })
  weightOptions?: string[];

  @ApiPropertyOptional()
  rating?: number;

  @ApiPropertyOptional()
  reviewsCount?: number;

  @ApiPropertyOptional()
  badge?: string;

  @ApiPropertyOptional()
  badgeColor?: string;

  @ApiPropertyOptional({ type: [ProductVariantResponseDto] })
  variants?: ProductVariantResponseDto[];

  @ApiPropertyOptional()
  gstPercent?: number;
}

export class StorefrontProductResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  price: number;

  @ApiPropertyOptional()
  originalPrice?: number;

  @ApiProperty()
  weight: string;

  @ApiProperty()
  rating: number;

  @ApiProperty()
  reviewsCount: number;

  @ApiProperty()
  image: string;

  @ApiPropertyOptional()
  badge?: string;

  @ApiPropertyOptional()
  badgeColor?: string;

  @ApiProperty()
  stock: number;

  @ApiPropertyOptional()
  category?: string;

  @ApiProperty({ type: [String] })
  images: string[];

  @ApiProperty({ type: [String] })
  benefits: string[];

  @ApiProperty({ type: [String] })
  weightOptions: string[];

  @ApiPropertyOptional({ type: [ProductVariantResponseDto] })
  variants?: ProductVariantResponseDto[];

  @ApiPropertyOptional()
  gstPercent?: number;
}
