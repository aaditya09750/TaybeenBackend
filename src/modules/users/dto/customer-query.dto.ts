import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { FilterQueryDto } from "../../../common/dto";

export class CustomerQueryDto extends FilterQueryDto {
  @ApiPropertyOptional({ description: "Filter by customer segment" })
  @IsOptional()
  @IsString()
  segment?: string;
}
