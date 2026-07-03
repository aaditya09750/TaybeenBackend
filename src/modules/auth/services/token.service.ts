import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService, JwtSignOptions } from "@nestjs/jwt";
import { JWT_CONFIG_KEY } from "../../../config/jwt.config";
import { AuthAudience, CustomerRole, UserRole } from "../../../common/enums";
import { JwtPayload } from "@/types";
import { compareHash, hashValue } from "../../../common/utils/hash.util";
import { AuthTokensResponseDto, AuthUserResponseDto } from "../dto";

export interface TokenUser {
  id: string;
  name: string;
  email: string;
  role: UserRole | CustomerRole;
  audience: AuthAudience;
  avatarUrl?: string;
  refreshTokenHash?: string;
}

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  buildUserResponse(user: TokenUser): AuthUserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      audience: user.audience,
      avatarUrl: user.avatarUrl,
    };
  }

  async issueTokenPair(user: TokenUser): Promise<{
    tokens: AuthTokensResponseDto;
    refreshTokenHash: string;
  }> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      audience: user.audience,
      role: user.role,
    };

    const accessExpiresIn =
      this.configService.get<string>(`${JWT_CONFIG_KEY}.accessExpiresIn`) ?? "15m";
    const refreshExpiresIn =
      this.configService.get<string>(`${JWT_CONFIG_KEY}.refreshExpiresIn`) ?? "7d";
    const refreshSecret = this.configService.get<string>(`${JWT_CONFIG_KEY}.refreshSecret`) ?? "";

    const accessToken = await this.jwtService.signAsync(payload);

    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, audience: user.audience },
      {
        secret: refreshSecret,
        expiresIn: refreshExpiresIn as JwtSignOptions["expiresIn"],
      }
    );

    const refreshTokenHash = await hashValue(refreshToken);

    return {
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: accessExpiresIn,
      },
      refreshTokenHash,
    };
  }

  async verifyRefreshToken(refreshToken: string): Promise<{ sub: string; audience: AuthAudience }> {
    const refreshSecret = this.configService.get<string>(`${JWT_CONFIG_KEY}.refreshSecret`) ?? "";

    return this.jwtService.verifyAsync<{ sub: string; audience: AuthAudience }>(refreshToken, {
      secret: refreshSecret,
    });
  }

  async validateRefreshToken(refreshToken: string, storedHash?: string): Promise<boolean> {
    if (!storedHash) {
      return false;
    }

    return compareHash(refreshToken, storedHash);
  }
}
