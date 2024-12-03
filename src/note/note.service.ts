import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Note, Prisma } from '@prisma/client';

@Injectable()
export class NoteService {
    constructor(private prisma: PrismaService) {}

    async createNote(data: { value: number; description?: string; userId: number }): Promise<Note> {
        return this.prisma.note.create({
            data,
        });
    }

    async getNotes(): Promise<Note[]> {
        return this.prisma.note.findMany();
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
