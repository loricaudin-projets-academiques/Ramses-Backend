import {
    Body,
    Controller,
    Delete,
    UnauthorizedException,
    Get,
    Param,
    Post,
    Session,
    UseGuards, HttpException, Put, BadRequestException,
    Logger
} from '@nestjs/common';
import {NoteService} from './note.service';
import {AuthRedirectGuard} from "../common/guards/auth.redirect.guard";
import {UserService} from "../user/user.service";
import {Role} from "@prisma/client";
import {UpdateNoteDTO} from "./dto/update-note-dto";
import {CreateNoteDto} from "./dto/create-note-dto";
import { AuthBlockGuard } from '../common/guards/auth.block.guard';

@Controller('notes')
@UseGuards(AuthBlockGuard)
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
        if (!Number(teacherId)) {
            throw new BadRequestException(`Invalid User ID: ${teacherId}`)
        }
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        },
        {
            role: Role.PROFESSEUR,
            idToCheck: Number(teacherId),
            httpException: UnauthorizedException,
            message: "Vous n'avez pas accès à cette ressource."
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
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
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
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }]);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        const note = await this.noteService.getNoteById(Number(id));
        this.userService.checkPermissions(user, [
        {
            role: Role.PROFESSEUR,
            httpException: UnauthorizedException,
            idToCheck: note.assignedTeacherId,
            message: "Vous n'avez pas accès à cette ressource."
        }]);
        return note;
    }

    @Post(':semestre')
    async createNote(
        @Session() session: Record<string, any>,
        @Body() body: CreateNoteDto,
        @Param('semestre') semestre: 'Automne' | 'Printemps',
    ) {
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }]);
        return this.noteService.createNote(body, semestre);
    }

    @Put(':id')
    async updateNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() body: UpdateNoteDTO
    ){
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }])

        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        this.userService.checkPermissions(user, [
            {
                role: Role.PROFESSEUR,
                httpException: UnauthorizedException,
                idToCheck: body.assignedTeacherId,
                message: "Vous n'avez pas accès à cette ressource."
            }]);
        return this.noteService.updateNote(Number(id), body);
    }

    @Delete(':id')
    async deleteNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }]);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        const note = await this.noteService.getNoteById(Number(id));
        this.userService.checkPermissions(user, [
            {
                role: Role.PROFESSEUR,
                httpException: UnauthorizedException,
                idToCheck: note.assignedTeacherId,
                message: "Vous n'avez pas accès à cette ressource."
            }]);
        return this.noteService.deleteNoteById(Number(id));
    }


    @Get('admin')
    async getAllNotes(@Session() session: Record<string, any>,) {
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [
          {
            role:Role.ETUDIANT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
          },
          {
            role: Role.PROFESSEUR,
            httpException: UnauthorizedException,
            message: "Un professeur n'a pas accès à l'espace admin."
          },
          {
            role: Role.STAFF,
            httpException: UnauthorizedException,
            message: "Un membre du staff n'a pas accès à l'espace admin."
          }
        ]);
        return this.noteService.getAllNotes();
    }
}
