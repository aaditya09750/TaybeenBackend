import { ApiProperty } from "@nestjs/swagger";
import { AuthAudience, CustomerRole, UserRole } from "../../../common/enums";

export class AuthUserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: [...Object.values(UserRole), ...Object.values(CustomerRole)] })
  role: UserRole | CustomerRole;

  @ApiProperty({ enum: AuthAudience })
  audience: AuthAudience;

  @ApiProperty({ required: false })
  avatarUrl?: string;
}

export class AuthTokensResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;

  @ApiProperty({ example: "15m" })
  expiresIn: string;
}

export class AuthResponseDto {
  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;

  @ApiProperty({ type: AuthTokensResponseDto })
  tokens: AuthTokensResponseDto;
}
