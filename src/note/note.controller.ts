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
import {Role} from "@prisma/client";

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
        if (user.role === Role.STUDENT || (user.role == Role.TEACHER && Number(teacherId) !== user.id)) {
            throw new ForbiddenException('Vous n\'avez pas accès à ces notes.');
        }
        return this.noteService.getNotesOfTeacher(Number(teacherId));
    }
    @Get('teacher')
    async getMyNotes(
        @Session() session: Record<string, any>,
    ){
        const user = await this.userService.getUserWithSession(session);
        if (user.role === Role.STUDENT) {
            throw new ForbiddenException('Vous n\'avez pas accès à ces notes.');
        }
        return this.noteService.getNotesOfTeacher(user.id);
    }
    @Get(':id/details')
    async getNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        if (user.role === Role.STUDENT) {
            throw new ForbiddenException('Les étudiants ne peuvent pas accéder aux notes.');
        }
        const note = await this.noteService.getNoteById(Number(id));
        if (user.role === Role.TEACHER && note.assignedTeacherId !== user.id) {
            throw new ForbiddenException('Vous n\'avez pas accès à cette note.');
        }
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

        if (user.role === Role.STUDENT) {
            throw new ForbiddenException('Les étudiants ne peuvent pas créer de rappels de notes');
        }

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
        if (user.role === Role.STUDENT || user.role === Role.TEACHER) {
            throw new ForbiddenException('Les étudiants et les professeurs ne peuvent pas supprimer une note.');
        }
        return this.noteService.deleteNoteById(Number(id));
    }
}