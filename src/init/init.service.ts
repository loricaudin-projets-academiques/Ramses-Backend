/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as fs from 'fs/promises'; // Utilisation de la version asynchrone
import { CalendarService } from 'src/modules/edt/calendar/calendar.service';
import { DateTime } from 'luxon';

@Injectable()
export class InitService {
  constructor(private prisma: PrismaService, private calendar: CalendarService) {}

  async init() {
    try {
      // Lire et parser les fichiers JSON de manière asynchrone
      const groupsData = JSON.parse(await fs.readFile('./src/init/groups.json', 'utf-8')).groups;
      const teachersData = JSON.parse(await fs.readFile('./src/init/teachers.json', 'utf-8')).teachers;
      const roomsData = JSON.parse(await fs.readFile('./src/init/room.json', 'utf-8')).rooms;
      const resourcesData = JSON.parse(await fs.readFile('./src/init/resourcesapogee.json', 'utf-8')).resources;

      for(const resource of resourcesData){
        await this.prisma.resourceApogee.create({
          data: {
            codeApogee: resource.codeapogee,
            label: resource.label
          }
        })
      }



      for(const group of groupsData) {
        await this.prisma.group.upsert({
          where: {
            resourceCode: group.resourceCode, // Assure-toi que resourceCode est unique dans la base
          },
          update: {
            name: group.name,
            semester: group.semester,
          },
          create: {
            resourceCode: group.resourceCode,
            name: group.name,
            semester: group.semestre,
            resourceModules: {
              connect: group.resourceModules.map((codeApogee) => ({ codeApogee })),
            },
          },
        })
      }

      for (const teacher of teachersData) {
        const existingUser = await this.prisma.user.findUnique({
          where: { email: `${teacher.firstName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}.${teacher.lastName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}@univ-lyon1.fr` },
        });
      
        if (!existingUser) {
          await this.prisma.user.upsert({
            where: {
              resourceCode: teacher.resourceCode, // Assurez-vous que resourceCode est unique dans la base
            },
            update: {
              casId: null,
              firstName: String(teacher.firstName),
              lastName: String(teacher.lastName),
              email: `${teacher.firstName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}.${teacher.lastName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}@univ-lyon1.fr`,
              role: 'TEACHER',
            },
            create: {
              casId: null,
              resourceCode: teacher.resourceCode,
              firstName: String(teacher.firstName),
              lastName: String(teacher.lastName),
              email: `${teacher.firstName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}.${teacher.lastName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}@univ-lyon1.fr`,
              role: 'TEACHER',
            },
          });

        } else {
          console.warn(`L'utilisateur avec l'email ${teacher.email} existe déjà.`);
        }
      }

      for (const room of roomsData) {
        await this.prisma.room.upsert({
          where: { resourceId: Number(room.id) },
          update: { name: room.nom }, // Update existing room
          create: { resourceId: Number(room.id), name: room.nom, type: "CLASSROOM" },
        });
      }
      
    
      console.log('Données des professeurs insérées avec succès !');

      await this.insertSchedule();

      console.log('Données des emplois du temps insérées avec succès !');
    } catch (error) {
      console.error('Erreur lors de l’insertion des données :', error);
      throw new Error('Une erreur est survenue lors de l\'initialisation');
    }
  }

  async insertSchedule() {
    // Récupérer tous les utilisateurs une seule fois
    // let groups: any[] = await this.prisma.group.findMany({
    //   where:{
    //     name : {
    //       in:  [
    //         'BUT3 RA1',
    //         'BUT3 RA1A',
    //         'BUT3 RA1B'
    //       ]
    //     }
    // }});
    const groups = await this.prisma.group.findMany();
  
    for (const group of groups) {
      const scheduleLinkApi = `https://adelb.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=${group.resourceCode}&projectId=0&calType=ical&firstDate=2025-03-30&lastDate=2025-04-05`;
      // Vérifier si parseICS nécessite une requête HTTP
      const icsData = await fetch(scheduleLinkApi).then((res) => res.text());
      const tabSchedule = this.calendar.parseICS(icsData);

      // return tabSchedule 


      for (const event of tabSchedule) {
        const primaryRoom = event.location.split(/[,\s]+/)[0];
        const fullName = (event.description.split('\n')[1]) || (event.description.split('\n')[0]);
        const emailName = fullName.split(' ')[1] + '.' + fullName.split(' ')[0];
        let groupName = (event.description.split(fullName)[0]).split('\n').join('').toString();

        if(groupName === ""){
          groupName = fullName.toString()
        }

        const group = await this.prisma.group.findMany({
          where: { name: groupName },
        });

        const room = await this.prisma.room.findMany({
          where: { name: primaryRoom },
        });

        const user = await this.prisma.user.findUnique({
          where: { email: `${emailName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}@univ-lyon1.fr` },
        });
        const startTimeLocal = new Date(event.start.toString())
        const endTimeLocal = new Date(event.end.toString())

        if(group[0] != undefined && room[0] !== undefined && user !== null) {
          await this.prisma.schedule.upsert({
            where: {
              codeSchedule: `${event.title}-${startTimeLocal.getTime()}-${group[0].id.toString()}`, // Use a unique identifier
            },
            update: {
              teacher: {
                connect: {
                  id: user.id,
                },
              },
              codeSchedule: `${event.title}-${startTimeLocal.getTime()}-${group[0].id.toString()}`,
              courseName: event.title,
              startTime: startTimeLocal,
              endTime: endTimeLocal,
              room: { connect: { id: Number(room[0].id) } },
              group: {
                connect: {
                  id: group[0].id,
                },
              },
            },
            create: {
              teacher: {
                connect: {
                  id: user.id,
                },
              },
              courseName: event.title,
              codeSchedule: `${event.title}-${startTimeLocal.getTime()}-${group[0].id}`,
              startTime: startTimeLocal,
              endTime: endTimeLocal,
              room: { connect: { id: Number(room[0].id) } },
              group: {
                connect: {
                  id: group[0].id,
                },
              },
            },
          });
        } else {
          if(room[0] !== undefined && group[0] != undefined) {
            await this.prisma.schedule.upsert({
              where: {
                codeSchedule: `${event.title}-${startTimeLocal.getTime()}-${group[0].id.toString()}`, // Clé unique pour identifier l'entrée
              },
              update: {
                courseName: event.title,
                startTime: startTimeLocal,
                endTime: endTimeLocal,
                group: {
                  connect: {
                    id: group[0].id,
                  },
                },
                room: { connect: { id: Number(room[0].id) } },
              },
              create: {
                courseName: event.title,
                codeSchedule: `${event.title}-${startTimeLocal.getTime()}-${group[0].id.toString()}`,
                startTime: startTimeLocal,
                endTime: endTimeLocal,
                group: {
                  connect: {
                    id: group[0].id,
                  },
                },
                room: { connect: { id: Number(room[0].id) } },
              },
            });
          } else {
            await this.prisma.schedule.upsert({
              where: {
                codeSchedule: `${event.title}-${startTimeLocal.getTime()}`, // Clé unique pour identifier l'entrée
              },
              update: {
                courseName: event.title,
                startTime: startTimeLocal,
                endTime: endTimeLocal,
              },
              create: {
                courseName: event.title,
                codeSchedule: `${event.title}-${startTimeLocal.getTime()}`,
                startTime: startTimeLocal,
                endTime: endTimeLocal,
              },
            });
          }
        }
      }
    }
  }

  async clearDatabase() {
    await this.prisma.notificationRgpd.deleteMany();
    await this.prisma.messageRgpd.deleteMany();
    await this.prisma.rgpdLog.deleteMany();
    await this.prisma.oldPersonalData.deleteMany();
    await this.prisma.consentLog.deleteMany();
    await this.prisma.document.deleteMany();
    await this.prisma.notification.deleteMany();
    await this.prisma.mail.deleteMany();
    await this.prisma.availability.deleteMany();
    await this.prisma.grade.deleteMany();
    await this.prisma.scheduleModificationRequest.deleteMany();
    await this.prisma.schedule.deleteMany();
    await this.prisma.absence.deleteMany();
    await this.prisma.note.deleteMany();
    await this.prisma.affectation.deleteMany();
    await this.prisma.planification.deleteMany();
    await this.prisma.competence.deleteMany();
    await this.prisma.disponibilite.deleteMany();
    await this.prisma.ressource.deleteMany();
    await this.prisma.maquette.deleteMany();
    await this.prisma.offer.deleteMany();
    await this.prisma.room.deleteMany();
    await this.prisma.group.deleteMany();
    await this.prisma.gradeType.deleteMany();
    await this.prisma.course.deleteMany();
    await this.prisma.user.deleteMany();
    await this.prisma.secondRole.deleteMany();
    await this.prisma.notificationType.deleteMany();
    await this.prisma.resourceApogee.deleteMany();
    
  
    console.log("Toutes les tables ont été vidées !");
  }
  
}
