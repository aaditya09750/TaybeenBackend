import { SetMetadata } from "@nestjs/common";

export const OPTIONAL_AUTH_KEY = "optionalAuth";

/** Allows public access but validates JWT when Authorization header is present. */
export const OptionalAuth = () => SetMetadata(OPTIONAL_AUTH_KEY, true);
