import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthRedirectGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        if (request.session.casId) {
            return true;
        } else {
            throw new UnauthorizedException(
              {
                  "statusCode": 401,
                  "message": "Vous n'êtes plus connecté",
                  "error": "Unauthorized",
                  "code": "USER_NOT_LOGGED_IN",
                  "reason": "Session expirée ou invalide"
              }
            );
        }
    }
}
