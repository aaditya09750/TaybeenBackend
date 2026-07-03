import { Module } from "@nestjs/common";
import { JwtModule, JwtModuleOptions, JwtSignOptions } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { JWT_CONFIG_KEY } from "../../config/jwt.config";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { User, UserSchema } from "./schemas";
import { JwtStrategy, GoogleStrategy } from "./strategies";
import { TokenService } from "./services";
import { MailModule } from "../mail/mail.module";

@Module({
  imports: [
    ConfigModule,
    PassportModule.register({ defaultStrategy: "jwt" }),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    MailModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): JwtModuleOptions => ({
        secret: configService.get<string>(`${JWT_CONFIG_KEY}.accessSecret`) ?? "",
        signOptions: {
          expiresIn: (configService.get<string>(`${JWT_CONFIG_KEY}.accessExpiresIn`) ??
            "15m") as JwtSignOptions["expiresIn"],
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, TokenService, JwtStrategy, GoogleStrategy],
  exports: [AuthService, TokenService, JwtModule, PassportModule, MongooseModule],
})
export class AuthModule {}
