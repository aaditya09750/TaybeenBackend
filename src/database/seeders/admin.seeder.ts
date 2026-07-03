import mongoose from "mongoose";
import { AuthAudience, UserRole } from "../../common/enums";
import { hashValue } from "../../common/utils/hash.util";
import { User, UserSchema } from "../../modules/auth/schemas/user.schema";

export interface AdminSeedOptions {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
}

export async function seedAdminUser(options: AdminSeedOptions): Promise<void> {
  const email = options.email.toLowerCase();
  const UserModel = mongoose.models[User.name] || mongoose.model(User.name, UserSchema);

  const existingAdmin = await UserModel.findOne({
    email,
    audience: AuthAudience.Admin,
  });

  if (existingAdmin) {
    console.log(`Admin user already exists: ${email}`);
    return;
  }

  const passwordHash = await hashValue(options.password);

  await UserModel.create({
    name: options.name,
    email,
    passwordHash,
    role: options.role || UserRole.SuperAdmin,
    audience: AuthAudience.Admin,
    isActive: true,
  });

  console.log(`Seeded admin user: ${email}`);
}
