import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AuthAudience, UserRole } from "../../common/enums";
import { NotFoundException, ForbiddenException, ConflictException } from "../../common/exceptions";
import { User, UserDocument } from "../auth/schemas/user.schema";
import { hashValue } from "../../common/utils/hash.util";

@Injectable()
export class AdminsService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async findAll() {
    const admins = await this.userModel
      .find({ audience: AuthAudience.Admin, isActive: true })
      .sort({ createdAt: -1 });

    return admins.map((admin) => ({
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    }));
  }

  async getProfile(adminId: string) {
    const admin = await this.userModel.findOne({
      _id: adminId,
      audience: AuthAudience.Admin,
      isActive: true,
    });

    if (!admin) {
      throw new NotFoundException("Admin user");
    }

    return {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      audience: admin.audience,
    };
  }

  async updateProfile(
    adminId: string,
    updateData: {
      id?: string;
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
    }
  ) {
    const admin = await this.userModel.findOne({
      _id: adminId,
      audience: AuthAudience.Admin,
      isActive: true,
    });

    if (!admin) {
      throw new NotFoundException("Admin user");
    }

    const isSuperAdmin = admin.role === "SuperAdmin";
    const targetId = isSuperAdmin && updateData.id ? updateData.id : adminId;

    let targetAdmin = admin;
    if (targetId !== adminId) {
      const found = await this.userModel.findOne({
        _id: targetId,
        audience: AuthAudience.Admin,
        isActive: true,
      });
      if (!found) {
        throw new NotFoundException("Target admin user");
      }
      targetAdmin = found;
    }

    if (updateData.name) {
      targetAdmin.name = updateData.name;
    }

    if (isSuperAdmin) {
      if (updateData.email) {
        const existing = await this.userModel.findOne({
          email: updateData.email.toLowerCase(),
          audience: AuthAudience.Admin,
          _id: { $ne: targetAdmin._id },
        });
        if (existing) {
          throw new ConflictException("Email is already in use by another admin");
        }
        targetAdmin.email = updateData.email.toLowerCase();
      }

      if (updateData.password) {
        targetAdmin.passwordHash = await hashValue(updateData.password);
      }

      if (updateData.role && targetId !== adminId) {
        targetAdmin.role = updateData.role;
      }
    } else {
      if (updateData.email || updateData.password || updateData.role) {
        throw new ForbiddenException("Admins cannot change email, password or role settings");
      }
    }

    await targetAdmin.save();

    return {
      id: targetAdmin._id.toString(),
      name: targetAdmin.name,
      email: targetAdmin.email,
      role: targetAdmin.role,
      audience: targetAdmin.audience,
    };
  }
}
