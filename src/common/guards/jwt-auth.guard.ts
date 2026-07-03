import { Injectable, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "@nestjs/passport";
import { IS_PUBLIC_KEY, OPTIONAL_AUTH_KEY } from "../decorators";
import { UnauthorizedException } from "../exceptions";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const optionalAuth = this.reflector.getAllAndOverride<boolean>(OPTIONAL_AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic && !optionalAuth) {
      return true;
    }

    if (isPublic && optionalAuth) {
      const request = context.switchToHttp().getRequest<{ headers: { authorization?: string } }>();
      const authorization = request.headers.authorization;

      if (!authorization?.startsWith("Bearer ")) {
        return true;
      }
    }

    return super.canActivate(context);
  }

  handleRequest<TUser = unknown>(
    err: Error | null,
    user: TUser,
    _info: unknown,
    context: ExecutionContext
  ): TUser {
    const optionalAuth = this.reflector.getAllAndOverride<boolean>(OPTIONAL_AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (optionalAuth && (err || !user)) {
      return undefined as TUser;
    }

    if (err || !user) {
      throw err ?? new UnauthorizedException();
    }

    return user;
  }
}
