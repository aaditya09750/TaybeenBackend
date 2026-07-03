import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
  Min,
} from "class-validator";
import { Type } from "class-transformer";

export class StockTransactionItemDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  variantId?: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  receivedOn: string;
}

export class AddStockDto {
  @ApiProperty({ type: [StockTransactionItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockTransactionItemDto)
  items: StockTransactionItemDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  receivedDate?: string;
}
