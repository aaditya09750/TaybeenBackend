import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";

export class AdminSignInDto {
  @ApiProperty({ example: "admin@taybeen.local" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "admin123!" })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}

export class CustomerSignInDto {
  @ApiProperty({ example: "customer@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}

export class CustomerSignUpDto {
  @ApiProperty({ example: "Maryam Ali" })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: "customer@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "+919876543210" })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  password: string;
}

export class ForgotPasswordDto {
  @ApiProperty()
  @IsEmail()
  email: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: "customer@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  confirmPassword: string;
}
