import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    HttpException,
    NotFoundException,
    Param,
    Post,
    Put,
    Query,
    Req,
    Session,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { AuthBlockGuard } from '../common/guards/auth.block.guard';
import { EditUserDTO } from './dto/update-user-dto';
import { UserService } from './user.service';
import { GetUserDTO } from './dto/get-user-dto';

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get('/')
    async getAllUsers(): Promise<User[]> {
        return this.userService.getAllUsers();
    }

    @Get('/role/:roleId')
    async getAllUsersByRoleId(@Param('roleId') roleId: number) {
        return this.userService.getAllUsersByRoleId(roleId);
    }

    @Put('/:id/add/relation/role/:roleId')
    async addRoleAtUser(
        @Param('roleId') roleId: number,
        @Param('id') userId: string,
    ) {
        this.addRoleAtUser(roleId, userId);
    }

    @Put('/:id/delete/relation/role/:roleId')
    async deleteRoleAtUser(
        @Param('roleId') roleId: number,
        @Param('id') userId: string,
    ) {
        this.deleteRoleAtUser(roleId, userId);
    }

    // @Get(':role')
    // async getUsers(@Param('role') role: String): Promise<User[]> {
    //     if (role) {
    //         return this.userService.getUsersByRole(role as Role);
    //     }
    //     return this.userService.getAllUsers();
    // }

    @Get(':id/show')
    async getUserById(@Param('id') id: string) {
        const convertedId = id;

        if (!convertedId) {
            throw new BadRequestException(`Invalid User ID: ${convertedId}`);
        }

        const result = await this.userService.getUserById(id);

        if (!result) {
            throw new NotFoundException(`User not found. ID: ${id}`);
        }

        return result;
    }

    @Post('user/:id/edit')
    @UseGuards(AuthBlockGuard)
    async editUserInfo(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() updateUserDTO: EditUserDTO,
    ) {
        const currentUser = await this.userService.getUserWithSession(session);
        // this.userService.checkPermissions(currentUser, [{
        //     roleToDenied:Role.STUDENT,
        //     httpException: UnauthorizedException,
        //     message: "Un étudiant ne peut pas modifier un user."
        // },
        // {
        //     roleToDenied: Role.TEACHER,
        //     httpException: UnauthorizedException,
        //     message: "Un professeur ne peut pas modifier un user."
        // }]);
        // TODO : eliott
        if (updateUserDTO.groupId !== undefined) {
            await this.userService.editUserGroup(id, updateUserDTO.groupId);
        }

        if (updateUserDTO.role !== undefined) {
            // Hack de merde, censé être un rôle dans le DTO sauf que le body le passe en string car c'est du JSON
            // const remapped = this.userService.getRoleFromAffiliation(updateUserDTO.role.name);
            // if (remapped !== undefined) {
            //     await this.userService.editUserRole(id, remapped);
            // }
            // TODO : eliott réécrire
        }
    }

    @Get('/session')
    async getCurrentUser(@Session() session: Record<string, any>) {
        return this.userService.getUserWithSession(session);
    }

    @Post('/get-connected-user')
    async getConnectedUser(
        @Session() session: Record<string, any>,
        @Body() body: GetUserDTO,
    ) {
        session.casId = body.casId;
        const user = await this.userService.getUserByCasId(body.casId);
        if (user == null) {
            throw new HttpException(
                `Vous n'êtes pas autorisé à accéder à cette application. Veuillez contacter l'administrateur système.`,
                403,
            );
        }
        return user;
    }

    @Delete('/session_remove')
    async removeCurrentUserSession(@Session() session: Record<string, any>) {
        await this.userService.removeUserSession(session);
    }

    @Put(':id')
    async updateUserProfileDescription(
        @Param('id') id: string,
        @Body() updateUserDto: EditUserDTO,
    ): Promise<User> {
        const user = this.userService.updateUserProfileDescription(
            id,
            updateUserDto.profileDescription,
        );

        return user;
    }
}
