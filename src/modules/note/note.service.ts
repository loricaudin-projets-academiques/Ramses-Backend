import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Note, Prisma } from '@prisma/client';
import {UpdateNoteDTO} from "./dto/update-note-dto";
import {CreateNoteDto} from "./dto/create-note-dto";

@Injectable()
export class NoteService {
    constructor(private prisma: PrismaService) {}

    async createNote(data: CreateNoteDto): Promise<Note> {
        return this.prisma.note.create({
            data,
        });
    }

    async updateNote(
        id: number,
        data: UpdateNoteDTO
    ): Promise<Note> {
        return this.prisma.note.update({
            where: {
                id: id,
                assignedTeacherId: data.assignedTeacherId
            },
            data: {
                subject: data.subject,
                testDateTime: data.testDateTime,
                depositDateTime: data.depositDateTime,
                linkTomuss: data.linkTomuss,
                isDeposited: data.isDeposited,
                description: data.description,
                groupId: data.groupId,
            },
        });
    }

    async getNotesOfTeacher(teacherId: number): Promise<Note[]> {
        return this.prisma.note.findMany({
            where: {
                assignedTeacherId: teacherId,
            },
            include: {
                assignedTeacher: true,
                group: true,
            },
        });
    }

    async getNoteById(id: number): Promise<Note | null> {
        return this.prisma.note.findUnique({
            where: { id },
            include: {
                assignedTeacher: true,
                group: true,
            },
        });
    }

    async deleteNoteById(id: number): Promise<Note> {
        return this.prisma.note.delete({
            where: { id },
        });
    }

    async getAllNotes(): Promise<Note[]> {
        return this.prisma.note.findMany();
    }
}
