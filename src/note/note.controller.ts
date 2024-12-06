import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    Param,
    Post,
    Session,
    UseGuards
} from '@nestjs/common';
import {NoteService} from './note.service';
import {AuthRedirectGuard} from "../user/auth/guards/auth.redirect.guard";
import {UserService} from "../user/user.service";
import {Role, User} from "@prisma/client";

@UseGuards(AuthRedirectGuard)
@Controller('notes')
export class NoteController {
    constructor(
        private readonly noteService: NoteService,
        private readonly userService: UserService
    ) {}
    @Get('teacher/:teacherId')
    async getNotesOfTeacher(
        @Session() session: Record<string, any>,
        @Param('teacherId') teacherId: string
    ){
        const user = await this.userService.getUserWithSession(session);

        checkPermissions(user, [{
            role:Role.STUDENT,
        },
        {
            role: Role.TEACHER,
            idToCheck: Number(teacherId)
        }]);
        return this.noteService.getNotesOfTeacher(Number(teacherId));
    }
    @Get('teacher')
    async getMyNotes(
        @Session() session: Record<string, any>,
    ){
        const user = await this.userService.getUserWithSession(session);
        checkPermissions(user, [{
            role:Role.STUDENT
        }]);
        return this.noteService.getNotesOfTeacher(user.id);
    }
    @Get(':id/details')
    async getNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        checkPermissions(user, [{
            role:Role.STUDENT
        }]);
        const note = await this.noteService.getNoteById(Number(id));
        checkPermissions(user, [
        {
            role: Role.TEACHER,
            idToCheck: note.assignedTeacherId
        }]);
        return note;
    }

    @Post()
    async createNote(
        @Session() session: Record<string, any>,
        @Body() body: Partial<{
            assignedTeacherId: number
            groupId: number
            subject: string
            testDateTime: Date
            depositDateTime: Date
            linkTomuss?: string
            description?: string
        }>,
    ) {
        const user = await this.userService.getUserWithSession(session);
        checkPermissions(user, [{
            role:Role.STUDENT
        }]);
        return this.noteService.createNote(body as {
            assignedTeacherId: number
            groupId: number
            subject: string
            testDateTime: Date
            depositDateTime: Date
            linkTomuss?: string
            description?: string
        });
    }

    @Delete(':id')
    async deleteNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        checkPermissions(user, [{
            role:Role.STUDENT
        },
        {
            role: Role.TEACHER
        }]);
        return this.noteService.deleteNoteById(Number(id));
    }
}

function checkPermissions(user:User, rolesToDenied: { role: Role, message?: string, idToCheck?: number}[]): void {
    rolesToDenied.forEach(roleToDenied => {
        if (user.role === roleToDenied.role) {
            if (roleToDenied.idToCheck) {
                if (roleToDenied.idToCheck !== user.id) {
                    throw new ForbiddenException(roleToDenied.message ? roleToDenied.message :'Vous n\'avez pas accès à cette espace');
                }
            } else {
                throw new ForbiddenException(roleToDenied.message ? roleToDenied.message :'Vous n\'avez pas accès à cette espace');
            }
        }
    })
}