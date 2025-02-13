import {Injectable, NotFoundException} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {Note, resourceApogee, Semester} from '@prisma/client';
import {CreateNoteDto} from "./dto/create-note-dto";
import * as puppeteer from 'puppeteer';
@Injectable()
export class NoteService {
    constructor(private prisma: PrismaService) {}

    async createNote(data: CreateNoteDto): Promise<Note> {
        data = this.refactorCreateDto(data);
      const group = await this.prisma.group.findUnique({
          where: {
              id: parseInt(data.groupId.toString())
          }
      })
        if (!group) {
            throw new NotFoundException(`Le groupe ${data.groupId} est introuvable.`)
        }
      
        const ressource = await this.prisma.resourceApogee.findFirst({
          where: {
              label: data.subject
          }
      })
        if (!ressource) {
            throw new NotFoundException(`Le groupe ${data.groupId} est introuvable.`)
        }
      const semester = group.semester.valueOf();
      var datetest = new Date(data.testDateTime)
      const anneeSemestre = this.getSchoolYearPart(datetest, semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase());
      data.linkTomuss = await this.generateLink(data.groupId.toString(), `${anneeSemestre}/${semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase()}`, ressource)
      return this.prisma.note.create({
          data,
          include: this.getIncludes()
      });
    }

    async updateNote(
        id: number,
        data: CreateNoteDto
    ): Promise<Note> {
        data = this.refactorCreateDto(data);
        return this.prisma.note.update({
            where: {
                id: id,
                assignedTeacherId: parseInt(data.assignedTeacherId.toString())
            },
            data,
            include: this.getIncludes()
        });
    }

    async getNotesOfTeacher(teacherId: number): Promise<Note[]> {
        return this.prisma.note.findMany({
            where: {
                assignedTeacherId: teacherId,
            },
            include: this.getIncludes()
        });
    }

    async getNoteById(id: number): Promise<Note | null> {
        return this.prisma.note.findUnique({
            where: { id },
            include: this.getIncludes()
        });
    }

    async deleteNoteById(id: number): Promise<Note> {
        return this.prisma.note.delete({
            where: { id },
        });
    }

    async getAllNotes(): Promise<Note[]> {
        return this.prisma.note.findMany({
            include: this.getIncludes()
        });
    }

    

      async generateLink(groupId: string, semestre: string, ressource: resourceApogee): Promise<string>{
        const group = await this.prisma.group.findUnique({
          where: {
              id: parseInt(groupId)
          }
      })
        if (!group) {
            throw new NotFoundException(`Le groupe ${groupId} est introuvable.`)
        }
      const groupName = (await group).name
      let identifiantgroup = "";
      if(/G\d+/.test(groupName)){
        identifiantgroup = "@_" + groupName.charAt(1);
      } else if (/RA\d+/.test(groupName)){
        identifiantgroup = "@_" + groupName.slice(-1)
      } else if(/AGED/.test(groupName)){
        identifiantgroup = "@_4"
      }

      return  "https://tomuss.univ-lyon1.fr/" + semestre + "/" + ressource.codeApogee + identifiantgroup
    }

    private getSchoolYearPart(date: Date, semestre: string): number {
        const year = date.getFullYear();
        const month = date.getMonth(); // Les mois sont indexés de 0 (janvier) à 11 (décembre)
        if (semestre == Semester.AUTOMNE || Semester.ANNEE) {
            // Automne : toujours l'année actuelle si après août
            return month >= 8 ? year : year - 1;
        } else {
            // Printemps : toujours l'année suivante si après août
            return month >= 8 ? year + 1 : year;
        }
    }
    refactorCreateDto(data: CreateNoteDto) {
        // @ts-ignore
        if (data.isDeposited === '') {
            data.isDeposited = false
        }
        data.assignedTeacherId = parseInt(data.assignedTeacherId.toString())
        data.groupId = parseInt(data.groupId.toString())
        data.depositDateTime = new Date(data.depositDateTime)
        data.testDateTime = new Date(data.testDateTime)
        return data
    }
    getIncludes() {
        return {
            assignedTeacher: true,
            group: true,
        }
    }
}
