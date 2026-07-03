import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { SortOrder } from "../enums";
import { PaginationQueryDto } from "./pagination.dto";

export class FilterQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: "Search term for text-based filtering" })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.Desc })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.Desc;

  @ApiPropertyOptional({ description: "Field name to sort by" })
  @IsOptional()
  @IsString()
  sortBy?: string;
}
