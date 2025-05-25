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
    Logger, NotFoundException, Query, Res
} from '@nestjs/common';
import {NoteService} from './note.service';
import {AuthRedirectGuard} from "../common/guards/auth.redirect.guard";
import {UserService} from "../user/user.service";
import {Role} from "@prisma/client";
import {UpdateNoteDTO} from "./dto/update-note-dto";
import {CreateNoteDto} from "./dto/create-note-dto";
import { AuthBlockGuard } from '../common/guards/auth.block.guard';
import {StudyReportService} from "./studyReport.service";
import {StudentData} from "./dto/generate-study-report-dto";
import { Response } from 'express';

@Controller('notes')
@UseGuards(AuthBlockGuard)
export class NoteController {
    constructor(
        private readonly noteService: NoteService,
        private readonly userService: UserService,
        private readonly studyReportService: StudyReportService,
    ) {}
    @Get('teacher/:teacherId')
    async getNotesOfTeacher(
        @Session() session: Record<string, any>,
        @Param('teacherId') teacherId: string,
        @Query('count') count?: boolean | string,
    ){
        const user = await this.userService.getUserWithSession(session);
        if (!Number(teacherId)) {
            throw new BadRequestException(`Invalid User ID: ${teacherId}`)
        }
        this.userService.checkPermissions(user, [{
            roleToDenied:Role.STUDENT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        },
        {
            roleToDenied: Role.TEACHER,
            idToCheck: teacherId,
            httpException: UnauthorizedException,
            message: "Vous n'avez pas accès à cette ressource."
        }]);
        count = !(count == "false" || count == undefined);
        return this.noteService.getNotesOfTeacher(teacherId, count);
    }
    @Get('teacher')
    async getMyNotes(
        @Session() session: Record<string, any>,
        @Query('count') count?: boolean | string,
    ){
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            roleToDenied:Role.STUDENT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }]);
        count = !(count == "false" || count == undefined);

        return this.noteService.getNotesOfTeacher(user.id, count);
    }
    @Get(':id/details')
    async getNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string
    ) {
        const user = await this.userService.getUserWithSession(session);

        this.userService.checkPermissions(user, [
            {
                roleToDenied:Role.STUDENT,
                httpException: UnauthorizedException,
                message: "Un étudiant n'a pas accès aux notes."
            },
            {
                roleToDenied:Role.STAFF,
                httpException: UnauthorizedException,
                message: "Un membre du staff n'a pas accès aux notes."
            },
        ]);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        const note = await this.noteService.getNoteById(Number(id));
        if (!note) {
            throw new NotFoundException(`Note ${id} introuvable`);
        }
        this.userService.checkPermissions(user, [
        {
            roleToDenied: Role.TEACHER,
            httpException: UnauthorizedException,
            idToCheck: note.assignedTeacherId,
            message: "Vous n'avez pas accès à cette ressource."
        }]);
        return note;
    }

    @Get('group/:groupId')
    async getNotesOfGroup(
        @Session() session: Record<string, any>,
        @Param('groupId') groupId: number,
        @Query('count') count?: boolean | string,
    ) {
        const user = await this.userService.getUserWithSession(session);

        if (!Number(groupId)) {
            throw new BadRequestException(`Invalid Group ID: ${groupId}`)
        }

        // Si l'utilisateur est un étudiant, vérifier qu'il accède uniquement aux notes de son propre groupe
        if (user.role === Role.STUDENT && user.groupId !== Number(groupId)) {
            throw new UnauthorizedException("Un étudiant ne peut accéder qu'aux notes de son propre groupe.");
        }

        count = !(count == "false" || count == undefined);
        return this.noteService.getNotesOfGroup(groupId, count);
    }

    @Post('')
    async createNote(
        @Session() session: Record<string, any>,
        @Body() body: CreateNoteDto,
    ) {
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            roleToDenied:Role.STUDENT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }]);
        return this.noteService.createNote(body);
    }

    @Put(':id')
    async updateNoteById(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() body: UpdateNoteDTO
    ){
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [{
            roleToDenied:Role.STUDENT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }])

        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        this.userService.checkPermissions(user, [
            {
                roleToDenied: Role.TEACHER,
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
            roleToDenied:Role.STUDENT,
            httpException: UnauthorizedException,
            message: "Un étudiant n'a pas accès aux notes."
        }]);
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Note ID: ${id}`)
        }
        const note = await this.noteService.getNoteById(Number(id));
        this.userService.checkPermissions(user, [
            {
                roleToDenied: Role.TEACHER,
                httpException: UnauthorizedException,
                idToCheck: note.assignedTeacherId,
                message: "Vous n'avez pas accès à cette ressource."
            }]);
        return this.noteService.deleteNoteById(Number(id));
    }

    @Post('studyReport/generate/mail')
    async generateStudyReport(@Body() fileData: StudentData[], @Res() res: Response) {
        try {
            const result = await this.studyReportService.generateReports(fileData);
            res.send(result);
        } catch (error) {
            res.status(500).send('Error generating reports: ' + error.message);
        }
    }

    @Post('studyReport/generate/download')
    async generateStudyReportForDownload(@Body() fileData: StudentData[], @Res() res: Response) {
        try {
            const zipBuffer = await this.studyReportService.generateReportsAsZip(fileData);

            res.setHeader('Content-Type', 'application/zip');
            res.setHeader('Content-Disposition', 'attachment; filename=study_reports.zip');
            res.setHeader('Content-Length', zipBuffer.length);

            res.send(zipBuffer);
        } catch (error) {
            res.status(500).send('Error generating reports for download: ' + error.message);
        }
    }

    @Get('student')
    async getMyStudentNotes(
        @Session() session: Record<string, any>,
        @Query('count') count?: boolean | string,
    ) {
        const user = await this.userService.getUserWithSession(session);

        // Vérifie que l'utilisateur est bien un étudiant
        if (user.role !== Role.STUDENT) {
            throw new UnauthorizedException("Seuls les étudiants peuvent accéder à leurs notes.");
        }

        // Vérifier que l'étudiant a bien un groupe
        if (!user.groupId) {
            throw new NotFoundException("Vous n'êtes assigné à aucun groupe.");
        }

        count = !(count == "false" || count == undefined);

        // Récupérer les notes du groupe de l'étudiant
        return this.noteService.getNotesOfGroup(user.groupId, count);
    }

}
