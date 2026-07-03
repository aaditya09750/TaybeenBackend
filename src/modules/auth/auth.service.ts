import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import * as crypto from "crypto";
import { Model } from "mongoose";
import { AuthAudience, CustomerRole, UserRole } from "../../common/enums";
import {
  BusinessException,
  ConflictException,
  UnauthorizedException,
} from "../../common/exceptions";
import { compareHash, hashValue } from "../../common/utils/hash.util";
import { formatMessageResponse } from "../../common/utils/response.util";
import { MailService } from "../mail/mail.service";
import {
  AdminSignInDto,
  AuthResponseDto,
  CustomerSignInDto,
  CustomerSignUpDto,
  ForgotPasswordDto,
  RefreshTokenDto,
  ResetPasswordDto,
} from "./dto";
import { User, UserDocument } from "./schemas";
import { TokenService } from "./services";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly tokenService: TokenService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService
  ) {}

  async adminSignIn(dto: AdminSignInDto): Promise<AuthResponseDto> {
    const user = await this.userModel
      .findOne({
        email: dto.email.toLowerCase(),
        audience: AuthAudience.Admin,
      })
      .select("+passwordHash");

    if (!user?.passwordHash) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!user.isActive) {
      throw new BusinessException(
        "Your account has been disabled. Please contact us or try again later."
      );
    }

    const isValid = await compareHash(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return this.buildAuthResponse(user);
  }

  async customerSignIn(dto: CustomerSignInDto): Promise<AuthResponseDto> {
    const user = await this.userModel
      .findOne({
        email: dto.email.toLowerCase(),
        audience: AuthAudience.Customer,
      })
      .select("+passwordHash");

    if (!user?.passwordHash) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!user.isActive) {
      throw new BusinessException(
        "Your account has been disabled. Please contact us or try again later."
      );
    }

    const isValid = await compareHash(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return this.buildAuthResponse(user);
  }

  async customerSignUp(dto: CustomerSignUpDto): Promise<AuthResponseDto> {
    const email = dto.email.toLowerCase();

    const existingUser = await this.userModel.findOne({
      email,
      audience: AuthAudience.Customer,
    });

    if (existingUser) {
      throw new ConflictException("An account with this email already exists");
    }

    const passwordHash = await hashValue(dto.password);

    const user = await this.userModel.create({
      name: dto.fullName.trim(),
      email,
      phone: dto.phone.trim(),
      passwordHash,
      role: CustomerRole.Customer,
      audience: AuthAudience.Customer,
      isActive: true,
    });

    return this.buildAuthResponse(user);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const email = dto.email.toLowerCase();
    const user = await this.userModel.findOne({
      email,
      audience: AuthAudience.Customer,
      isActive: true,
    });

    if (user) {
      if (user.googleId) {
        throw new BusinessException(
          "Accounts registered with Google cannot reset their password. Please sign in using Google."
        );
      }

      // Generate a secure random token (64 hex characters)
      const token = crypto.randomBytes(32).toString("hex");

      // Hash the token to save securely in the DB
      const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

      // Set token expiration (1 hour from now)
      user.passwordResetToken = hashedToken;
      user.passwordResetExpires = new Date(Date.now() + 3600000);
      await user.save();

      // Retrieve first origin configured in CORS_ORIGINS as frontend URL
      const frontendUrl =
        this.configService.get<string[]>("app.corsOrigins")?.[0] ?? "http://localhost:3000";

      const resetLink = `${frontendUrl}/reset-password?token=${token}&email=${encodeURIComponent(
        email
      )}`;

      // Dispatch the password reset email asynchronously
      this.mailService.sendPasswordResetEmail(email, user.name, resetLink).catch((err) => {
        this.logger.error(`Failed to send password reset email to ${email}:`, err);
      });
    }

    return formatMessageResponse(
      "If an account exists for this email, password reset instructions will be sent"
    );
  }

  async resetPassword(dto: ResetPasswordDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException("Passwords do not match");
    }

    const email = dto.email.toLowerCase();
    const user = await this.userModel
      .findOne({
        email,
        audience: AuthAudience.Customer,
        isActive: true,
      })
      .select("+passwordResetToken +passwordResetExpires");

    if (!user || !user.passwordResetToken || !user.passwordResetExpires) {
      throw new BadRequestException("Invalid or expired password reset token");
    }

    // Verify token expiration
    if (user.passwordResetExpires.getTime() < Date.now()) {
      throw new BadRequestException("Invalid or expired password reset token");
    }

    // Compare token hash
    const hashedToken = crypto.createHash("sha256").update(dto.token).digest("hex");
    if (user.passwordResetToken !== hashedToken) {
      throw new BadRequestException("Invalid or expired password reset token");
    }

    // Update password
    user.passwordHash = await hashValue(dto.password);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return formatMessageResponse("Password has been reset successfully");
  }

  async refreshToken(dto: RefreshTokenDto): Promise<AuthResponseDto> {
    let payload: { sub: string; audience: AuthAudience };

    try {
      payload = await this.tokenService.verifyRefreshToken(dto.refreshToken);
    } catch {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const user = await this.userModel
      .findOne({
        _id: payload.sub,
        audience: payload.audience,
        isActive: true,
      })
      .select("+refreshTokenHash");

    if (!user) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const isValid = await this.tokenService.validateRefreshToken(
      dto.refreshToken,
      user.refreshTokenHash
    );

    if (!isValid) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    return this.buildAuthResponse(user);
  }

  async logout(userId?: string) {
    if (userId) {
      await this.userModel.updateOne({ _id: userId }, { $unset: { refreshTokenHash: 1 } });
    }

    return formatMessageResponse("Logged out successfully");
  }

  async googleAuthLogin(googleUser: {
    googleId: string;
    email: string;
    name: string;
    avatarUrl?: string;
  }): Promise<AuthResponseDto> {
    const email = googleUser.email.toLowerCase();

    // First try to find user by googleId or email with Customer audience
    let user = await this.userModel.findOne({
      $or: [{ googleId: googleUser.googleId }, { email }],
      audience: AuthAudience.Customer,
    });

    if (!user) {
      // Create new customer
      user = await this.userModel.create({
        googleId: googleUser.googleId,
        name: googleUser.name,
        email,
        avatarUrl: googleUser.avatarUrl,
        role: CustomerRole.Customer,
        audience: AuthAudience.Customer,
        isActive: true,
      });
    } else {
      let changed = false;
      if (!user.googleId) {
        user.googleId = googleUser.googleId;
        changed = true;
      }
      if (!user.avatarUrl && googleUser.avatarUrl) {
        user.avatarUrl = googleUser.avatarUrl;
        changed = true;
      }
      if (changed) {
        await user.save();
      }
    }

    return this.buildAuthResponse(user);
  }

  private async buildAuthResponse(user: UserDocument): Promise<AuthResponseDto> {
    const tokenUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      audience: user.audience,
      avatarUrl: user.avatarUrl,
    };

    const { tokens, refreshTokenHash } = await this.tokenService.issueTokenPair(tokenUser);

    user.refreshTokenHash = refreshTokenHash;
    await user.save();

    return {
      user: this.tokenService.buildUserResponse(tokenUser),
      tokens,
    };
  }
}
