import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthRedirectGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        if (request.session.cas_user) {
            return true;
        } else {
            const redirectUrl = encodeURIComponent(request.originalUrl);
            response.redirect(`/auth/login?redirectUrl=${redirectUrl}`);
            return false;
        }
    }
}
