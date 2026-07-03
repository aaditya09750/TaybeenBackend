import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Profile, Strategy, VerifyCallback } from "passport-google-oauth20";
import { GOOGLE_CONFIG_KEY } from "../../../config/google.config";

interface GoogleUser {
  googleId: string;
  email: string;
  name: string;
  picture: string | null;
  accessToken: string;
}

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, "google") {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>(`${GOOGLE_CONFIG_KEY}.clientId`) ?? "",
      clientSecret: configService.get<string>(`${GOOGLE_CONFIG_KEY}.clientSecret`) ?? "",
      callbackURL: configService.get<string>(`${GOOGLE_CONFIG_KEY}.callbackUrl`) ?? "",
      scope: ["email", "profile"],
      passReqToCallback: true,
    });
  }

  async validate(
    req: any,
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback
  ): Promise<GoogleUser> {
    const { id, name, emails, photos } = profile;
    const user: GoogleUser = {
      googleId: id,
      email: emails && emails[0] ? emails[0].value : "",
      name: name ? `${name.givenName || ""} ${name.familyName || ""}`.trim() : "",
      picture: photos && photos[0] ? photos[0].value : null,
      accessToken,
    };
    done(null, user);
    return user;
  }
}
