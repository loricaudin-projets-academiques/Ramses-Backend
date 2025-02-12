import {
    BadRequestException,
    Body,
    Controller, Delete,
    Get,
    Param,
    Post,
    Put,
    Session,
    UnauthorizedException,
} from '@nestjs/common';
import { Role, User } from '@prisma/client';
import {UserService} from "../user/user.service";
import {NoteService} from "../note/note.service";
import { GroupeService } from '../groupe/groupe.service';
import { CreateGroupeDto } from '../groupe/dto/create-groupe-dto';
import { UpdateGroupeDto } from '../groupe/dto/update-groupe-dto';
import {CreateUserDTO} from "../user/dto/create-user-dto";
import {CreateSecondRoleDto} from "../second-role/dto/create-second-role-dto";
import {SecondRoleService} from "../second-role/second-role.service";

@Controller('admin')
export class AdminController {

    constructor(
        private readonly userService: UserService,
        private readonly noteService: NoteService,
        private readonly groupeService: GroupeService,
        private readonly secondRoleService: SecondRoleService,
    ) {}

    @Get('notes')
    async getNotesAdmin(@Session() session: Record<string, any>,) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.noteService.getAllNotes();
    }

    @Get('users')
    async getUsersAdmin(@Session() session: Record<string, any>,) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.userService.getAllUsers();
    }

    @Get('user/:id')
    async getUserByIdAdmin(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid User ID: ${id}`)
        }
        return this.userService.getUserById(Number(id));
    }

    @Post('user')
    async createUser(
        @Session() session: Record<string, any>,
        @Body() createUserDTO: CreateUserDTO,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.userService.createUser(createUserDTO)
    }

    @Put('user/:id')
    async updateUser(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() updateUserDTO: CreateUserDTO,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid User ID: ${id}`)
        }
        return this.userService.updateUserAdmin(Number(id), updateUserDTO);
    }

    @Delete('user/:id')
    async deleteUser(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid User ID: ${id}`)
        }
        return this.userService.deleteUserById(Number(id))
    }

    @Post('second-role')
    async createSecondRole(
        @Session() session: Record<string, any>,
        @Body() body: CreateSecondRoleDto,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.secondRoleService.createSecondRole(body);
    }

    @Get('second-roles')
    async getSecondRolesAdmin(@Session() session: Record<string, any>,) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.secondRoleService.getAllSecondRoles()
    }
    @Get('second-role/:id')
    async getSecondRoleById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Second Id ID: ${id}`)
        }
        return this.secondRoleService.getSecondRoleById(Number(id));
    }
    @Put('second-role/:id')
    async updateSecondRoleById(
        @Session() session: Record<string, any>,
        @Body() body: CreateSecondRoleDto,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Second Id ID: ${id}`)
        }
        return this.secondRoleService.updateSecondRoleById(Number(id), body);
    };

    @Delete('second-role/:id')
    async deleteSecondRoleById(
      @Session() session: Record<string, any>,
      @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);

        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Second Id ID: ${id}`)
        }
        const messages = await this.secondRoleService.hasEntities(Number(id));
        if (messages.length > 0) {
            let messageException = '<i class="fa-solid fa-triangle-exclamation"></i> Ce rôle est déjà lié à:';
            for (const message of messages) {
                messageException += `<br>${message.message}`;
            }
            throw new UnauthorizedException(messageException);
        }
        return this.secondRoleService.deleteSecondRoleById(Number(id));
    }

    @Get('group/:id')
    async getGroupeByIdAdmin(
      @Session() session: Record<string, any>,
      @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Group ID: ${id}`)
        }
        return this.groupeService.getGroupeById(Number(id));
    }

    @Get('groups')
    async getGroupsAdmin(@Session() session: Record<string, any>,) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.groupeService.getAllGroupes()
    }

    @Post('group')
    async createGroupAdmin(
      @Session() session: Record<string, any>,
      @Body() body: CreateGroupeDto,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.groupeService.createGroupe(body);
    }

    @Put('group/:id')
    async updateGroupeByIdAdmin(
      @Session() session: Record<string, any>,
      @Param('id') id: string,
      @Body() body: UpdateGroupeDto
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Group ID: ${id}`)
        }
        return this.groupeService.updateGroupeById(Number(id), body);
    }

    @Delete('group/:id')
    async deleteGroupeByIdAdmin(
      @Session() session: Record<string, any>,
      @Param('id') id: string,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Group ID: ${id}`)
        }
        const messages = await this.groupeService.hasEntities(Number(id));
        if (messages.length > 0) {
            let messageException = '<i class="fa-solid fa-triangle-exclamation"></i> Ce groupe est déjà lié à:';
            for (const message of messages) {
                messageException += `<br>${message.message}`;
            }
            throw new UnauthorizedException(messageException);
        }

        return this.groupeService.deleteGroupById(Number(id));
    }

    @Post('users/csv')
    async addManyUsers(
        @Session() session: Record<string, any>,
        @Body() users: CreateUserDTO[],
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.userService.addManyUsersCSV(users);
    }

    async checkPermission(user: User): Promise<void> {
        this.userService.checkPermissions(user, [
            {
                roleToDenied:Role.STUDENT,
                httpException: UnauthorizedException,
                message: "Un étudiant n'a pas accès aux notes."
            },
            {
                roleToDenied: Role.TEACHER,
                httpException: UnauthorizedException,
                message: "Un professeur n'a pas accès à l'espace admin."
            },
            {
                roleToDenied: Role.STAFF,
                httpException: UnauthorizedException,
                message: "Un membre du staff n'a pas accès à l'espace admin."
            }
        ]);
    }
}
