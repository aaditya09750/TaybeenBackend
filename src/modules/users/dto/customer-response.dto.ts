import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CustomerAddressResponseDto {
  @ApiPropertyOptional()
  firstName?: string;

  @ApiPropertyOptional()
  lastName?: string;

  @ApiPropertyOptional()
  street?: string;

  @ApiPropertyOptional()
  city?: string;

  @ApiPropertyOptional()
  state?: string;

  @ApiPropertyOptional()
  postalCode?: string;

  @ApiPropertyOptional()
  country?: string;

  @ApiPropertyOptional()
  phone?: string;

  @ApiPropertyOptional()
  email?: string;
}

export class CustomerResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  initial: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  phone: string;

  @ApiProperty()
  ordersCount: number;

  @ApiProperty()
  totalSpent: number;

  @ApiProperty()
  joinedDate: string;

  @ApiPropertyOptional()
  avatarUrl?: string;

  @ApiPropertyOptional({ type: CustomerAddressResponseDto })
  address?: CustomerAddressResponseDto;

  @ApiPropertyOptional({ type: CustomerAddressResponseDto })
  billingAddress?: CustomerAddressResponseDto;

  @ApiPropertyOptional({ type: CustomerAddressResponseDto })
  shippingAddress?: CustomerAddressResponseDto;

  @ApiPropertyOptional()
  segment?: string;

  @ApiPropertyOptional()
  isActive?: boolean;
}

export class CustomersKpisResponseDto {
  @ApiProperty()
  totalCustomers: number;

  @ApiProperty()
  totalOrders: number;

  @ApiProperty()
  totalRevenue: number;
}
