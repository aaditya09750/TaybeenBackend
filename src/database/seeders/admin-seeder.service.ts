import { Injectable, OnApplicationBootstrap, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AuthAudience, UserRole } from "../../common/enums";
import { hashValue } from "../../common/utils/hash.util";
import { User, UserDocument } from "../../modules/auth/schemas/user.schema";

@Injectable()
export class AdminSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeederService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly configService: ConfigService
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    try {
      const existingAdmin = await this.userModel.findOne({
        audience: AuthAudience.Admin,
      });

      if (existingAdmin) {
        this.logger.log("Admin users already exist in database. Auto-seeding skipped.");
        return;
      }

      this.logger.log(
        "No admin users found in connected database. Auto-seeding initial admin accounts..."
      );

      const superAdminEmail =
        this.configService.get<string>("SEED_SUPER_ADMIN_EMAIL")?.trim() ||
        "taybeendevelopment@gmail.com";
      const superAdminPassword =
        this.configService.get<string>("SEED_SUPER_ADMIN_PASSWORD")?.trim() || "TaybeenAdmin@321!";
      const superAdminName =
        this.configService.get<string>("SEED_SUPER_ADMIN_NAME")?.trim() || "Taybeen Super Admin";

      const adminEmail =
        this.configService.get<string>("SEED_ADMIN_EMAIL")?.trim() || "taybeen@gmail.com";
      const adminPassword =
        this.configService.get<string>("SEED_ADMIN_PASSWORD")?.trim() || "Admin@321!";
      const adminName =
        this.configService.get<string>("SEED_ADMIN_NAME")?.trim() || "Taybeen Admin";

      // Seed SuperAdmin
      const superAdminPasswordHash = await hashValue(superAdminPassword);
      await this.userModel.create({
        name: superAdminName,
        email: superAdminEmail.toLowerCase(),
        passwordHash: superAdminPasswordHash,
        role: UserRole.SuperAdmin,
        audience: AuthAudience.Admin,
        isActive: true,
      });
      this.logger.log(`Auto-seeded SuperAdmin: ${superAdminEmail}`);

      // Seed Admin
      const adminPasswordHash = await hashValue(adminPassword);
      await this.userModel.create({
        name: adminName,
        email: adminEmail.toLowerCase(),
        passwordHash: adminPasswordHash,
        role: UserRole.Admin,
        audience: AuthAudience.Admin,
        isActive: true,
      });
      this.logger.log(`Auto-seeded Admin: ${adminEmail}`);

      this.logger.log("Automatic admin database seeding completed successfully.");
    } catch (error: any) {
      this.logger.error("Failed during automatic admin database seeding:", error?.stack || error);
    }
  }
}
