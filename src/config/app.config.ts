import { registerAs } from "@nestjs/config";

export default registerAs("app", () => ({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: parseInt(process.env.PORT ?? "5000", 10),
  apiPrefix: process.env.API_PREFIX ?? "api",
  apiVersion: process.env.API_VERSION ?? "1",
  name: process.env.APP_NAME ?? "Taybeen API",
  url: process.env.APP_URL ?? "http://localhost:5000",
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  adminUrl:
    process.env.ADMIN_URL ??
    (process.env.CORS_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .find((origin) => origin.includes("admin")) ??
    (process.env.CORS_ORIGINS ?? "").split(",")[1]?.trim() ??
    "http://localhost:3001",
  bodyLimit: parseInt(process.env.BODY_LIMIT ?? "1048576", 10),
}));

export const APP_CONFIG_KEY = "app";
