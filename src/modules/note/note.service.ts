import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Note, Prisma } from '@prisma/client';
import {UpdateNoteDTO} from "./dto/update-note-dto";
import {CreateNoteDto} from "./dto/create-note-dto";
import * as puppeteer from 'puppeteer';
@Injectable()
export class NoteService {
    constructor(private prisma: PrismaService) {}

    async createNote(data: CreateNoteDto, semestre: string): Promise<Note> {

      const group = this.prisma.group.findUnique({
          where: {
              id: data.groupId
          }
      })
      var datetest = new Date(data.testDateTime)
      const anneeSemestre = this.getSchoolYearPart(datetest, semestre);
      data.linkTomuss = await this.generateLink(`${anneeSemestre}/${semestre}`, (await group).name, data.subject);
      return this.prisma.note.create({
          data: {
            assignedTeacherId: data.assignedTeacherId,
            groupId: data.groupId,
            subject: data.subject,
            testDateTime: data.testDateTime,
            depositDateTime: data.depositDateTime,
            linkTomuss: data.linkTomuss,
            description: data.description,
          }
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
        if (semestre == "Automne") {
            // Automne : toujours l'année actuelle si après août
            return month >= 8 ? year : year - 1;
        } else {
            // Printemps : toujours l'année suivante si après août
            return month >= 8 ? year + 1 : year;
        }
    }
}
