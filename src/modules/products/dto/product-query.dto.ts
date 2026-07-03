import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { FilterQueryDto } from "../../../common/dto";
import { ProductStatus } from "../../../common/enums";

export class ProductQueryDto extends FilterQueryDto {
  @ApiPropertyOptional({ description: "Filter by category name or slug" })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ enum: ProductStatus })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiPropertyOptional({ description: "Filter by product type (admin, vendor, all)" })
  @IsOptional()
  @IsString()
  type?: string;
}
