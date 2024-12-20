import {Body, Controller, Delete, Get, Param, Post, Req, Session, UnauthorizedException} from '@nestjs/common';
import {UserService} from "./user.service";
import {Role} from "@prisma/client";
import {Request} from "express";

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get('/session')
    async getCurrentUser(
        @Session() session: Record<string, any>,
    ) {
        return this.userService.getUserWithSession(session)
    }

    @Get('/casId/:casId')
    async getUserByCasId(@Param('casId') id: string) {
        return this.userService.getUserByCasId(id);
    }

    @Post('/getorcreate')
    async getOrCreateUser(
        @Session() session: Record<string, any>,
        @Body() body: Partial<{
            casId: string;
            name: string;
            email: string;
            role: string;
        }>,
    ){
        let user = await this.userService.getUserByCasId(body.casId);
        if (user == null) {
            user = await this.userService.createUser({
                casId: body.casId,
                name: body.name,
                email: body.email,
                role: this.userService.getRoleFromAffiliation(body.role)
            })
        }
        session.casId = body.casId
        return user
    }

    @Delete('/session_remove')
    async removeCurrentUserSession(
        @Session() session: Record<string, any>
    ) {
        await this.userService.removeUserSession(session)
    }
}
