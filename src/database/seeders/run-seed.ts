import { config } from "dotenv";
import mongoose from "mongoose";
import { AuthAudience, UserRole } from "../../common/enums";
import { User, UserSchema } from "../../modules/auth/schemas/user.schema";
import { seedAdminUser } from "./admin.seeder";

config();

async function run(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME ?? "taybeen";

  if (!uri) {
    throw new Error("MONGODB_URI is required to run seeders");
  }

  await mongoose.connect(uri, { dbName });

  const UserModel = mongoose.models[User.name] || mongoose.model(User.name, UserSchema);
  // Clear all existing administrators before seeding to ensure a clean state
  await UserModel.deleteMany({ audience: AuthAudience.Admin });

  await seedAdminUser({
    email:
      (process.env.SEED_SUPER_ADMIN_EMAIL && process.env.SEED_SUPER_ADMIN_EMAIL.trim()) ||
      "taybeendevelopment@gmail.com",
    password:
      (process.env.SEED_SUPER_ADMIN_PASSWORD && process.env.SEED_SUPER_ADMIN_PASSWORD.trim()) ||
      "TaybeenAdmin@321!",
    name:
      (process.env.SEED_SUPER_ADMIN_NAME && process.env.SEED_SUPER_ADMIN_NAME.trim()) ||
      "Taybeen Super Admin",
    role: UserRole.SuperAdmin,
  });

  await seedAdminUser({
    email:
      (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_EMAIL.trim()) || "taybeen@gmail.com",
    password:
      (process.env.SEED_ADMIN_PASSWORD && process.env.SEED_ADMIN_PASSWORD.trim()) || "Admin@321!",
    name: (process.env.SEED_ADMIN_NAME && process.env.SEED_ADMIN_NAME.trim()) || "Taybeen Admin",
    role: UserRole.Admin,
  });

  await mongoose.disconnect();
  console.log("Database seeding completed (only admin users seeded)");
}

run().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
