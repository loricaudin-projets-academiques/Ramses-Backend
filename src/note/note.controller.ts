import {
    Body,
    Controller,
    Delete,
    UnauthorizedException,
    Get,
    Param,
    Post,
    Session,
    UseGuards, HttpException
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

        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException
        },
        {
            role: Role.PROFESSEUR,
            idToCheck: Number(teacherId),
            httpException: UnauthorizedException
        }]);
        return this.noteService.getNotesOfTeacher(Number(teacherId));
    }
    @Get('teacher')
    async getMyNotes(
        @Session() session: Record<string, any>,
    ){
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException
        }]);
        return this.noteService.getNotesOfTeacher(user.id);
    }
    @Get(':id/details')
    async getNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException
        }]);
        const note = await this.noteService.getNoteById(Number(id));
        this.userService.checkPermissions(user, [
        {
            role: Role.PROFESSEUR,
            httpException: UnauthorizedException,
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
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException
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
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException
        },
        {
            role: Role.PROFESSEUR,
            httpException: UnauthorizedException
        }]);
        return this.noteService.deleteNoteById(Number(id));
    }
}
