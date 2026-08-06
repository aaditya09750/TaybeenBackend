import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";
import { FilterQueryDto } from "../../../common/dto";
import { OrderStatus, PaymentMethod } from "../../../common/enums";
import { AddressInputDto } from "../../users/dto/update-billing.dto";

export class OrderItemInputDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ example: "500g" })
  @IsOptional()
  @IsString()
  weight?: string;

  @ApiPropertyOptional({ example: "AJWA-500" })
  @IsOptional()
  @IsString()
  variantSku?: string;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderItemInputDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items: OrderItemInputDto[];

  @ApiProperty({ type: AddressInputDto })
  @ValidateNested()
  @Type(() => AddressInputDto)
  shippingAddress: AddressInputDto;

  @ApiPropertyOptional({ type: AddressInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressInputDto)
  billingAddress?: AddressInputDto;

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiPropertyOptional({ example: "TAYBEEN10" })
  @IsOptional()
  @IsString()
  couponCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  giftMessage?: string;

  @ApiPropertyOptional({ description: "Required for guest checkout when not authenticated" })
  @IsOptional()
  @IsString()
  customerEmail?: string;
}

export class OrderQueryDto extends FilterQueryDto {
  @ApiPropertyOptional({ enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({ enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  priceRange?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  couponCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commissionStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  payoutStartDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  payoutEndDate?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus })
  @IsEnum(OrderStatus)
  status: OrderStatus;
}

export class OrderItemResponseDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  price: number;

  @ApiProperty()
  image: string;

  @ApiPropertyOptional()
  weight?: string;
}

export class AdminOrderResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  hexId: string;

  @ApiProperty()
  customerName: string;

  @ApiProperty()
  customerInitial: string;

  @ApiProperty()
  customerEmail: string;

  @ApiProperty()
  customerPhone: string;

  @ApiProperty()
  date: string;

  @ApiProperty()
  itemsCount: number;

  @ApiProperty()
  totalAmount: number;

  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @ApiProperty()
  paymentMethod: string;

  @ApiProperty()
  shippingAddress: string;

  @ApiPropertyOptional()
  billingAddress?: string;

  @ApiProperty()
  subtotal: number;

  @ApiProperty()
  shipping: number | string;

  @ApiProperty()
  tax: number;

  @ApiProperty()
  total: number;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items: OrderItemResponseDto[];

  @ApiPropertyOptional()
  couponCode?: string;

  @ApiPropertyOptional()
  commissionStatus?: string;
}

export class OrdersKpisResponseDto {
  @ApiProperty()
  totalOrders: number;

  @ApiProperty()
  pendingCount: number;

  @ApiProperty()
  completedCount: number;

  @ApiProperty()
  revenueTotal: number;
}

export class UpdateOrderCommissionStatusDto {
  @ApiProperty()
  @IsString()
  commissionStatus: "Pending" | "Paid";
}

export class BulkPayCommissionsDto {
  @ApiProperty()
  @IsString()
  couponCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endDate?: string;
}
