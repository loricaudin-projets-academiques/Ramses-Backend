import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Note, Prisma } from '@prisma/client';

@Injectable()
export class NoteService {
    constructor(private prisma: PrismaService) {}

    async createNote(data: {
        assignedTeacherId: number
        groupId: number
        subject: string
        testDateTime: Date
        depositDateTime: Date
        linkTomuss?: string
        description?: string
    }): Promise<Note> {
        return this.prisma.note.create({
            data,
        });
    }

    async getNotesOfTeacher(teacherId: number): Promise<Note[]> {
        return this.prisma.note.findMany({
            where: {
                assignedTeacherId: teacherId,
            },
        });
    }

    async getNoteById(id: number): Promise<Note | null> {
        return this.prisma.note.findUnique({
            where: { id },
        });
    }

    async deleteNoteById(id: number): Promise<Note> {
        return this.prisma.note.delete({
            where: { id },
        });
    }
}
