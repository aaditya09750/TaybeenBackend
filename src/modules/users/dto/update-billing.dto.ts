import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEmail, IsNotEmpty, IsOptional, IsString, ValidateNested } from "class-validator";

export class AddressInputDto {
  @ApiProperty({ example: "Maryam" })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: "Ali" })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: "Flat 402, Green Valley Apartments" })
  @IsString()
  @IsNotEmpty()
  streetAddress: string;

  @ApiProperty({ example: "Pune" })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: "Maharashtra" })
  @IsString()
  @IsNotEmpty()
  stateProvince: string;

  @ApiProperty({ example: "411045" })
  @IsString()
  @IsNotEmpty()
  postalCode: string;

  @ApiProperty({ example: "India" })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({ example: "+919876543210" })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: "customer@example.com" })
  @IsEmail()
  email: string;
}

export class UpdateCustomerBillingDto {
  @ApiProperty({ type: AddressInputDto })
  @ValidateNested()
  @Type(() => AddressInputDto)
  billingAddress: AddressInputDto;

  @ApiPropertyOptional({ type: AddressInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressInputDto)
  shippingAddress?: AddressInputDto;
}
