import { Request } from "express";
import { AuthAudience, CustomerRole, UserRole } from "@/common/enums";

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthTokensResponse extends TokenPair {
  expiresIn: string;
}

export interface AuthUserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole | CustomerRole;
  audience: AuthAudience;
}

export interface JwtPayload {
  sub: string;
  email: string;
  audience: AuthAudience;
  role: UserRole | CustomerRole;
  permissions?: string[];
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}
