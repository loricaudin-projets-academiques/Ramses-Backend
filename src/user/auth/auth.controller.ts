import {Controller, Get, Query, Redirect, Req, Res, Session} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}


    @Redirect()
    @Get('login')
    async signIn(
        @Req() req: Request,
        @Session() session: Record<string, any>,
        @Query('redirectUrl') redirectUrl: string,
        @Query('ticket') ticket: string,
    ) {

        return await this.authService.signIn(req, session, redirectUrl, ticket);
    }

    @Redirect()
    @Get('logout')
    signOut(@Session() session: Record<string, any>) {
        return this.authService.signOut(session);
    }
}
