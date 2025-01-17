import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthRedirectGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        if (request.session.casId) {
            return true;
        } else {
            const redirectUrl = encodeURIComponent(request.originalUrl);
            console.log(redirectUrl)
            response.redirect(`http://localhost:4200`);
            return false;
        }
    }
}
