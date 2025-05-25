import {
    BadRequestException,
    Body,
    Controller, Delete,
    Get, NotFoundException,
    Param,
    Post,
    Put, Query,
    Session,
    UnauthorizedException,
} from '@nestjs/common';
import { Role, User } from '@prisma/client';
import {UserService} from "../user/user.service";
import {NoteService} from "../note/note.service";
import { GroupeService } from '../group/groupe.service';
import { CreateGroupeDto } from '../group/dto/create-groupe-dto';
import { UpdateGroupeDto } from '../group/dto/update-groupe-dto';
import {CreateUserDTO} from "../user/dto/create-user-dto";
import {CreateSecondRoleDto} from "../second-role/dto/create-second-role-dto";
import {SecondRoleService} from "../second-role/second-role.service";
import {CreateNoteDto} from "../note/dto/create-note-dto";
import {UpdateNoteDTO} from "../note/dto/update-note-dto";
import {ResourceApogeeService} from "../resource-apogee/resource-apogee.service";
import {NotesReminderService} from "../notes-reminder/notes-reminder.service";

@Controller('admin')
export class AdminController {

    constructor(
        private readonly userService: UserService,
        private readonly noteService: NoteService,
        private readonly groupeService: GroupeService,
        private readonly secondRoleService: SecondRoleService,
        private readonly resourceApogeeService: ResourceApogeeService,
        private readonly notesReminderService: NotesReminderService
    ) {}

    @Get('notes')
    async getNotesAdmin(
        @Session() session: Record<string, any>,
        @Query('count') count?: string | boolean,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        count = !(count == "false" || count == undefined);
        return this.noteService.getAllNotes(count);
    }

    @Post('note')
    async createNote(
        @Session() session: Record<string, any>,
        @Body() createNoteDto: CreateNoteDto,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        const group = await this.groupeService.getGroupeById(Number(createNoteDto.groupId));
        if (!group) {
            throw new NotFoundException(`Le groupe ${createNoteDto.groupId} est introuvable.`)
        }
        const teacher = await this.userService.getUserById(createNoteDto.assignedTeacherId);
        if (!teacher) {
            throw new NotFoundException(`Le professeur ${createNoteDto.assignedTeacherId} est introuvable.`)
        }
        return this.noteService.createNote(createNoteDto)
    }
    @Put('note/:id')
    async updateNote(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() updateNoteDTO: UpdateNoteDTO,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        const group = await this.groupeService.getGroupeById(updateNoteDTO.groupId);
        if (!group) {
            throw new NotFoundException(`Le groupe ${updateNoteDTO.groupId} est introuvable.`)
        }
        const teacher = await this.userService.getUserById(updateNoteDTO.assignedTeacherId);
        if (!teacher) {
            throw new NotFoundException(`Le professeur ${updateNoteDTO.assignedTeacherId} est introuvable.`)
        }
        return this.noteService.updateNote(Number(id), updateNoteDTO);
    }

    @Get('note/:id')
    async getNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid User ID: ${id}`)
        }
        return this.noteService.getNoteById(Number(id));
    }
    @Delete('note/:id')
    async deleteNote(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        return this.noteService.deleteNoteById(Number(id))
    }

    @Get('users')
    async getUsersAdmin(
        @Session() session: Record<string, any>,
        @Query('role') role?: Role,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);
        return this.userService.getAllUsers(role);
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
        return this.userService.getUserById(id);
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
        return this.userService.updateUserAdmin(id, updateUserDTO);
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
        return this.userService.deleteUserById(id)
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
        await this.checkPermission(user, [Role.TEACHER]);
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
        // await this.checkPermission(user);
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

    @Get('resource-apogees')
    async getResourceApogees(
        @Session() session: Record<string, any>,
    ) {
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user, [Role.TEACHER]);
        return this.resourceApogeeService.getAll();
    }

    async checkPermission(user: User, rolesToIgnore:Role[] = []): Promise<void> {
        if (!(rolesToIgnore.includes(user.role))) {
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

    /**
     * Sends a notification email to a teacher for a specific unsubmitted note
     * @param session User session
     * @param noteId ID of the note to send a reminder for
     * @returns Result of the notification
     */
    @Post('notes/notify/:noteId')
    async notifyTeacherForNote(
        @Session() session: Record<string, any>,
        @Param('noteId') noteId: string,
    ) {
        // Check if user has admin permissions
        const user = await this.userService.getUserWithSession(session);
        await this.checkPermission(user);

        // Validate noteId
        if (!Number(noteId)) {
            throw new BadRequestException(`Invalid Note ID: ${noteId}`);
        }

        // Send the notification
        return this.notesReminderService.sendNoteReminder(Number(noteId));
    }
}
