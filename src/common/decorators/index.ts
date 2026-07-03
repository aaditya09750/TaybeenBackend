import { SetMetadata } from "@nestjs/common";
import { AuthAudience, UserRole } from "../enums";

export const IS_PUBLIC_KEY = "isPublic";
export const ROLES_KEY = "roles";
export const AUDIENCE_KEY = "audience";
export const API_SCOPE_KEY = "apiScope";

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const Audience = (audience: AuthAudience) => SetMetadata(AUDIENCE_KEY, audience);

export const ApiScope = (scope: string) => SetMetadata(API_SCOPE_KEY, scope);

export const AdminOnly = () => Audience(AuthAudience.Admin);

export const CustomerOnly = () => Audience(AuthAudience.Customer);

export * from "./current-user.decorator";
export * from "./optional-auth.decorator";
