import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { AuthAudience, UserRole } from "../../../common/enums";

export class AdminResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiPropertyOptional({ enum: AuthAudience })
  audience?: AuthAudience;
}
