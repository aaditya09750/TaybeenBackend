import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ApiResponseDto<T = unknown> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: "Operation completed successfully" })
  message: string;

  @ApiPropertyOptional()
  data?: T;

  @ApiPropertyOptional()
  meta?: Record<string, unknown>;

  @ApiProperty({ example: "2026-06-20T12:00:00.000Z" })
  timestamp: string;

  @ApiPropertyOptional()
  path?: string;
}
