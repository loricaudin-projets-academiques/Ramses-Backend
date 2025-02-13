import {Injectable, NotFoundException} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {Note, Semester} from '@prisma/client';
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
      const subject = await this.prisma.resourceApogee.findUnique({
          where: {
              id: parseInt(data.subjectId.toString())
          },
      })
      if (!subject) {
          throw new NotFoundException(`Le sujet ${data.subjectId} est introuvable.`)

      }
      const semester = group.semester;
      var datetest = new Date(data.testDateTime);
      const anneeSemestre = this.getSchoolYearPart(datetest, semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase());
      // data.linkTomuss = await this.generateLink(`${anneeSemestre}/${semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase()}`, , subject.label);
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

    async generateLink(semestre: string, groupe: string, module: string): Promise<string> {
        if (!semestre || !groupe || !module) {
          throw new Error('Paramètres manquants : semestre, groupe, module');
        }
        
        const browser = await puppeteer.launch({
          headless: true, // Pas de fenêtre de navigateur
        });

        try {
          const page = await browser.newPage();

          // Accéder à la page du générateur
          await page.goto('https://perso.liris.cnrs.fr/pierre-antoine.champin/enseignement/glt/', {
            waitUntil: 'networkidle0',
          });

          // Sélectionner les options dans les menus déroulants
          await page.select('#semestre', semestre);

          // Utiliser la fonction findOptionInSelect pour trouver l'option du groupe
          const groupeValue = await this.findOptionInSelect(page, '#groupe', groupe);
          await page.select('#groupe', groupeValue);

          // Utiliser la fonction findOptionInSelect pour trouver l'option du module
          const moduleValue = await this.findOptionInSelect(page, '#module', module);
          await page.select('#module', moduleValue);

          // Attendre que le lien soit généré
          await page.waitForSelector('#tomuss[href]');
          const generatedLink = await page.$eval('#tomuss', (a: HTMLAnchorElement) => a.href);

          return generatedLink;
        } catch (error) {
          console.error('Erreur lors de la génération du lien:', error);
          throw new Error('Erreur lors de la génération du lien');
        } finally {
          await browser.close();
        }
      }

      // Trouver l'option dans un select, en tenant compte des optgroup
      async findOptionInSelect(page: puppeteer.Page, selectId: string, searchValue: string): Promise<string> {
        // Sélectionner l'élément select par son ID
        const optionValue = await page.evaluate(
          (selectId: string, searchValue: string) => {
            const selectElement = document.querySelector(selectId) as HTMLSelectElement;
            if (!selectElement) {
              console.error(`Le select avec l'ID ${selectId} n'a pas été trouvé.`);
              return null;
            }

            // Parcourir chaque optgroup
            for (const optgroup of selectElement.getElementsByTagName('optgroup')) {
              // Vérifier chaque option dans l'optgroup
              for (const option of optgroup.getElementsByTagName('option')) {
                // Chercher si la valeur ou le texte correspond à la recherche
                if (option.value === searchValue || option.textContent?.trim() === searchValue) {
                  return option.value; // Retourner la valeur de l'option trouvée
                }
              }
            }
            console.log("cest nul");
            return null; // Si aucune option ne correspond
          },
          selectId,
          searchValue
        );
        if (!optionValue) {
          throw new Error(`Option "${searchValue}" non trouvée dans le menu ${selectId}`);
        }
        return optionValue;
    }

    private getSchoolYearPart(date: Date, semestre: string): number {
        const year = date.getFullYear();
        const month = date.getMonth(); // Les mois sont indexés de 0 (janvier) à 11 (décembre)
        if (semestre == Semester.AUTOMNE) {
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
        data.subjectId = parseInt(data.subjectId.toString())
        data.depositDateTime = new Date(data.depositDateTime)
        data.testDateTime = new Date(data.testDateTime)
        return data
    }
    getIncludes() {
        return {
            assignedTeacher: true,
            group: true,
            subject: true,
        }
    }
}
