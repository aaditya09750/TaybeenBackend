import { registerAs } from "@nestjs/config";

export default registerAs("swagger", () => ({
  enabled: process.env.NODE_ENV !== "production" || process.env.SWAGGER_ENABLED === "true",
  title: process.env.SWAGGER_TITLE ?? "Taybeen API",
  description:
    process.env.SWAGGER_DESCRIPTION ?? "Shared backend API for Taybeen admin panel and storefront",
  version: process.env.SWAGGER_VERSION ?? "1.0",
  path: process.env.SWAGGER_PATH ?? "docs",
}));

export const SWAGGER_CONFIG_KEY = "swagger";
