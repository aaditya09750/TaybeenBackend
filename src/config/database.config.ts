import { registerAs } from "@nestjs/config";

export default registerAs("database", () => ({
  uri: process.env.MONGODB_URI ?? "mongodb://localhost:27017/taybeen",
  dbName: process.env.MONGODB_DB_NAME ?? "taybeen",
}));

export const DATABASE_CONFIG_KEY = "database";
