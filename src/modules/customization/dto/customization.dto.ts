import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsObject,
  IsString,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  IsNotEmpty,
  IsOptional,
} from "class-validator";

export class UpdateCustomizationSectionDto {
  @ApiProperty({ type: Object })
  @IsObject()
  data: Record<string, unknown>;
}

export class HeroCustomizationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  mainHeading: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heading2?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heading3?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  supportingText: string;

  @ApiProperty({ type: [String], minItems: 4, maxItems: 4 })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  heroImages: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  sideImages?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];
}

export class CustomizationResponseDto {
  @ApiProperty()
  hero: HeroCustomizationDto;

  @ApiProperty()
  story: Record<string, unknown>;

  @ApiProperty()
  offer: Record<string, unknown>;

  @ApiProperty()
  delivery: Record<string, unknown>;

  @ApiProperty()
  gifting: Record<string, unknown>;
}
