import { Controller, Get, Post, Param, Body, Delete } from '@nestjs/common';
import { NoteService } from './note.service';

@Controller('notes')
export class NoteController {
    constructor(private readonly noteService: NoteService) {}

    @Get()
    async getNotes() {
        return this.noteService.getNotes();
    }

    @Get(':id')
    async getNoteById(@Param('id') id: string) {
        return this.noteService.getNoteById(Number(id));
    }

    @Post()
    async createNote(
        @Body() body: { value: number; description?: string; userId: number },
    ) {
        return this.noteService.createNote(body);
    }

    @Delete(':id')
    async deleteNoteById(@Param('id') id: string) {
        return this.noteService.deleteNoteById(Number(id));
    }
}
