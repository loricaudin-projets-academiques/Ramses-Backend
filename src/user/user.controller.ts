import {Body, Controller, Get, Param, Post, Session, UnauthorizedException} from '@nestjs/common';
import {UserService} from "./user.service";
import {Role} from "@prisma/client";

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get(':id')
    async getUserById(@Param('id') id: string) {
        return this.userService.getUserById(Number(id));
    }

    @Get('/casId/:casId')
    async getUserByCasId(@Param('casId') id: string) {
        return this.userService.getUserByCasId(id);
    }

    @Post()
    async createNote(
        @Body() body: Partial<{
            casId: string;
            name: string;
            email: string;
            role: string;
        }>,
    ) {
        return this.userService.createUser(body as {
            casId: string
            name: string
            email: string
            role: string
        });
    }
}
