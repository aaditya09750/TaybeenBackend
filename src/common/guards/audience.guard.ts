import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AUDIENCE_KEY } from "../decorators";
import { AuthAudience } from "../enums";
import { ForbiddenException } from "../exceptions";
import { AuthenticatedRequest } from "@/types";

@Injectable()
export class AudienceGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredAudience = this.reflector.getAllAndOverride<AuthAudience>(AUDIENCE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredAudience) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (request.user?.audience !== requiredAudience) {
      throw new ForbiddenException("You do not have access to this resource");
    }

    return true;
  }
}
