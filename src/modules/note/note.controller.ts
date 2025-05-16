import {
    Body,
    Controller,
    Delete,
    UnauthorizedException,
    Get,
    Param,
    Post,
    Session,
    UseGuards,
    Put,
    BadRequestException,
    NotFoundException,
    Query,
} from '@nestjs/common';
import { NoteService } from './note.service';
import { UserService } from '../user/user.service';
import { Role } from '@prisma/client';
import { UpdateNoteDTO } from './dto/update-note-dto';
import { CreateNoteDto } from './dto/create-note-dto';
import { AuthBlockGuard } from '../common/guards/auth.block.guard';

@Controller('notes')
@UseGuards(AuthBlockGuard)
export class NoteController {
    constructor(
        private readonly noteService: NoteService,
        private readonly userService: UserService,
    ) {}
    @Get('teacher/:teacherId')
    async getNotesOfTeacher(
        @Session() session: Record<string, any>,
        @Param('teacherId') teacherId: string,
        @Query('count') count?: boolean | string,
    ) {
        const user = await this.userService.getUserWithSession(session);
        if (!Number(teacherId)) {
            throw new BadRequestException(`Invalid User ID: ${teacherId}`);
        }
        // this.userService.checkPermissions(user, [{
        //     roleToDenied: Role.STUDENT,
        //     httpException: UnauthorizedException,
        //     message: "Un étudiant n'a pas accès aux notes."
        // },
        // {
        //     roleToDenied: Role.TEACHER,
        //     idToCheck: teacherId,
        //     httpException: UnauthorizedException,
        //     message: "Vous n'avez pas accès à cette ressource."
        // }]);
        // TODO : eliott
        count = !(count == 'false' || count == undefined);
        return this.noteService.getNotesOfTeacher(teacherId, count);
    }
    @Get('teacher')
    async getMyNotes(
        @Session() session: Record<string, any>,
        @Query('count') count?: boolean | string,
    ) {
        const user = await this.userService.getUserWithSession(session);
        // this.userService.checkPermissions(user, [{
        //     roleToDenied:Role.STUDENT,
        //     httpException: UnauthorizedException,
        //     message: "Un étudiant n'a pas accès aux notes."
        // }]);
        // TODO : eliott
        count = !(count == 'false' || count == undefined);

        return this.noteService.getNotesOfTeacher(user.id, count);
    }
    @Get(':id/details')
    async getNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
    ) {
        const user = await this.userService.getUserWithSession(session);

        // this.userService.checkPermissions(user, [
        //     {
        //         roleToDenied:Role.STUDENT,
        //         httpException: UnauthorizedException,
        //         message: "Un étudiant n'a pas accès aux notes."
        //     },
        //     {
        //         roleToDenied:Role.STAFF,
        //         httpException: UnauthorizedException,
        //         message: "Un membre du staff n'a pas accès aux notes."
        //     },
        // ]);
        // TODO : eliott
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`);
        }
        const note = await this.noteService.getNoteById(Number(id));
        if (!note) {
            throw new NotFoundException(`Note ${id} introuvable`);
        }
        // this.userService.checkPermissions(user, [
        // {
        //     roleToDenied: Role.TEACHER,
        //     httpException: UnauthorizedException,
        //     idToCheck: note.assignedTeacherId,
        //     message: "Vous n'avez pas accès à cette ressource."
        // }]);
        // TODO : eliott
        return note;
    }

    @Post('')
    async createNote(
        @Session() session: Record<string, any>,
        @Body() body: CreateNoteDto,
    ) {
        const user = await this.userService.getUserWithSession(session);
        // this.userService.checkPermissions(user, [{
        //     roleToDenied:Role.STUDENT,
        //     httpException: UnauthorizedException,
        //     message: "Un étudiant n'a pas accès aux notes."
        // }]);
        // TODO : eliott
        return this.noteService.createNote(body);
    }

    @Put(':id')
    async updateNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() body: UpdateNoteDTO,
    ) {
        const user = await this.userService.getUserWithSession(session);
        // this.userService.checkPermissions(user, [{
        //     roleToDenied: Role.STUDENT,
        //     httpException: UnauthorizedException,
        //     message: "Un étudiant n'a pas accès aux notes."
        // }])
        // TODO : eliott

        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`);
        }
        // this.userService.checkPermissions(user, [
        //     {
        //         roleToDenied: Role.TEACHER,
        //         httpException: UnauthorizedException,
        //         idToCheck: body.assignedTeacherId,
        //         message: "Vous n'avez pas accès à cette ressource."
        //     }]);
        // TODO : eliott
        return this.noteService.updateNote(Number(id), body);
    }

    @Delete(':id')
    async deleteNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
    ) {
        const user = await this.userService.getUserWithSession(session);
        // this.userService.checkPermissions(user, [{
        //     roleToDenied:Role.STUDENT,
        //     httpException: UnauthorizedException,
        //     message: "Un étudiant n'a pas accès aux notes."
        // }]);
        // TODO : eliott
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`);
        }
        const note = await this.noteService.getNoteById(Number(id));
        // this.userService.checkPermissions(user, [
        //     {
        //         roleToDenied: Role.TEACHER,
        //         httpException: UnauthorizedException,
        //         idToCheck: note.assignedTeacherId,
        //         message: "Vous n'avez pas accès à cette ressource."
        //     }]);
        // TODO : eliott
        return this.noteService.deleteNoteById(Number(id));
    }
}
