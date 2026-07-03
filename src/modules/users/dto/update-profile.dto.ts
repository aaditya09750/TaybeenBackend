import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpdateCustomerProfileDto {
  @ApiProperty({ example: "Maryam Ali" })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: "+919876543210" })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ example: "https://cdn.example.com/avatar.png" })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
