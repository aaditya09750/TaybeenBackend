import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Request, Response } from "express";
import { CurrentUserId, Public } from "../../common/decorators";
import { GoogleAuthGuard } from "../../common/guards";
import { AuthService } from "./auth.service";
import {
  AdminSignInDto,
  AuthResponseDto,
  CustomerSignInDto,
  CustomerSignUpDto,
  ForgotPasswordDto,
  RefreshTokenDto,
  ResetPasswordDto,
} from "./dto";

@ApiTags("Auth")
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService
  ) {}

  @Public()
  @Post("admin/signin")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Admin sign-in" })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  adminSignIn(@Body() dto: AdminSignInDto) {
    return this.authService.adminSignIn(dto);
  }

  @Public()
  @Post("customer/signin")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Customer sign-in" })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  customerSignIn(@Body() dto: CustomerSignInDto) {
    return this.authService.customerSignIn(dto);
  }

  @Public()
  @Post("customer/signup")
  @ApiOperation({ summary: "Customer sign-up" })
  @ApiResponse({ status: 201, type: AuthResponseDto })
  customerSignUp(@Body() dto: CustomerSignUpDto) {
    return this.authService.customerSignUp(dto);
  }

  @Public()
  @Post("customer/forgot-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Request password reset" })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @Post("customer/reset-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Reset customer password using token" })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Public()
  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Refresh access token" })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  refreshToken(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Logout current session" })
  logout(@CurrentUserId() userId?: string) {
    return this.authService.logout(userId);
  }

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get("google")
  @ApiOperation({ summary: "Google OAuth redirect" })
  async googleAuth() {
    // Handled by passport: initiates redirect to Google
  }

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get("google/callback")
  @ApiOperation({ summary: "Google OAuth callback" })
  async googleAuthCallback(@Req() req: Request, @Res() res: Response) {
    const googleUser = req.user as {
      googleId: string;
      email: string;
      name: string;
      picture?: string;
    };
    const authResult = await this.authService.googleAuthLogin({
      googleId: googleUser.googleId,
      email: googleUser.email,
      name: googleUser.name,
      avatarUrl: googleUser.picture,
    });

    // Redirect back to the frontend storefront URL (the first CORS origin)
    const frontendUrl =
      this.configService.get<string[]>("app.corsOrigins")?.[0] ?? "http://localhost:3000";

    const avatarParam = authResult.user.avatarUrl
      ? `&avatarUrl=${encodeURIComponent(authResult.user.avatarUrl)}`
      : "";

    const redirectState = req.query.state as string;
    const redirectParam = redirectState ? `&redirect=${encodeURIComponent(redirectState)}` : "";

    return res.redirect(
      `${frontendUrl}/auth/callback?accessToken=${authResult.tokens.accessToken}&refreshToken=${authResult.tokens.refreshToken}&name=${encodeURIComponent(authResult.user.name)}&email=${encodeURIComponent(authResult.user.email)}${avatarParam}${redirectParam}`
    );
  }
}
