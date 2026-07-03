import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreatePaymentOrderDto {
  @ApiProperty({ description: "Taybeen order MongoDB ID" })
  @IsString()
  @IsNotEmpty()
  orderId: string;
}

export class VerifyPaymentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  razorpayOrderId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  razorpayPaymentId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  razorpaySignature: string;
}

export class PaymentOrderResponseDto {
  @ApiProperty()
  orderId: string;

  @ApiProperty()
  hexId: string;

  @ApiProperty()
  razorpayOrderId: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  keyId: string;
}
