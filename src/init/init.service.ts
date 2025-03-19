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
      //console.log(test)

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
              connect: group.resourceModules.map((id) => ({ id })),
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

      this.insertSchedule();

      console.log('Données des emplois du temps insérées avec succès !');

      await this.insertOffers();
    } catch (error) {
      console.error('Erreur lors de l’insertion des données :', error);
      throw new Error('Une erreur est survenue lors de l\'initialisation');
    }
  }

  async insertSchedule() {
    // Récupérer tous les utilisateurs une seule fois
    const groups = await this.prisma.group.findMany();
  
    for (const group of groups) {
      const scheduleLinkApi = `https://adelb.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=${group.resourceCode}&projectId=0&calType=ical&firstDate=2024-08-19&lastDate=2025-08-01`;

      // Vérifier si parseICS nécessite une requête HTTP
      const icsData = await fetch(scheduleLinkApi).then((res) => res.text());
      const tabSchedule = this.calendar.parseICS(icsData);

      for (const event of tabSchedule) {
        const primaryRoom = event.location.split(/[,\s]+/)[0];
        const fullName = (event.description.split('\n')[1]) || (event.description.split('\n')[0]);
        const emailName = fullName.split(' ')[1] + '.' + fullName.split(' ')[0];
        const groupName = (event.description.split(fullName)[0]).split('\n').join('').toString();

        const group = await this.prisma.group.findMany({
          where: { name: groupName },
        });

        const room = await this.prisma.room.findMany({
          where: { name: primaryRoom },
        });

        const user = await this.prisma.user.findUnique({
          where: { email: `${emailName.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, '')}@univ-lyon1.fr` },
        });

        const startTimeLocal = DateTime.fromISO(event.start, { zone: "utc" })
        .setZone("Europe/Paris")
        .toJSDate();
        const endTimeLocal = DateTime.fromISO(event.end, { zone: "utc" })
        .setZone("Europe/Paris")
        .toJSDate();

        if(group[0] != undefined && room[0] !== undefined && user !== null) {
          await this.prisma.schedule.upsert({
            where: {
              codeSchedule: `${event.title}-${startTimeLocal.getTime()}`, // Use a unique identifier
            },
            update: {
              teacher: {
                connect: {
                  id: user.id,
                },
              },
              codeSchedule: `${event.title}-${startTimeLocal.getTime()}`,
              courseName: event.title,
              startTime: startTimeLocal,
              endTime: new Date(endTimeLocal),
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
              codeSchedule: `${event.title}-${startTimeLocal.getTime()}`,
              startTime: startTimeLocal,
              endTime: new Date(endTimeLocal),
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
                codeSchedule: `${event.title}-${startTimeLocal.getTime()}`, // Clé unique pour identifier l'entrée
              },
              update: {
                courseName: event.title,
                startTime: startTimeLocal,
                endTime: new Date(endTimeLocal),
                group: {
                  connect: {
                    id: group[0].id,
                  },
                },
                room: { connect: { id: Number(room[0].id) } },
              },
              create: {
                courseName: event.title,
                codeSchedule: `${event.title}-${startTimeLocal.getTime()}`,
                startTime: startTimeLocal,
                endTime: new Date(endTimeLocal),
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
                endTime: new Date(endTimeLocal),
              },
              create: {
                courseName: event.title,
                codeSchedule: `${event.title}-${startTimeLocal.getTime()}`,
                startTime: startTimeLocal,
                endTime: new Date(endTimeLocal),
              },
            });
          }
        }
      }
    }
  }

  async insertOffers() {
    try {
      const offersData = JSON.parse(await fs.readFile('./src/init/offers.json', 'utf-8'));
      
      for (const offer of offersData) {
        await this.prisma.offer.create({
          data: {
            title: offer.title as string,
            description: offer.description as string,
            company_id: offer.company ,
            location: offer.location || 'Non spécifié',
            contractType: offer.contractType || 'INTERNSHIP', // Valeur par défaut
            startDate: offer.startDate ? new Date(offer.startDate) : new Date(),
            duration: offer.duration || 0,
            status: offer.status || 'OPEN',
            tutorId: offer.tutorId as string || null,
            studentId: offer.studentId as string || null
          }
        });
      }
  
      console.log(`${offersData.length} offres insérées avec succès`);
    } catch (error) {
      console.error('Erreur lors de l\'insertion des offres :', error);
      throw new Error('Échec de l\'insertion des offres');
    }
  }

  async insertUsers() {
    try {
      const usersData = JSON.parse(await fs.readFile('./src/init/users.json', 'utf-8'));
      
      for (const user of usersData) {
        await this.prisma.user.create({
          data: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            casId: user.casId || null,
            dateBorn: user.dateBorn || new Date(),
            resourceCode: user.resourceCode || null,
            isVacataire: user.isVacataire || false,
            status: user.status || "active",
            profileDescription: user.profileDescription || null,
            secondRole: user.secondRoleId 
              ? { connect: { id: user.secondRoleId } }
              : undefined,
            group: user.groupId 
              ? { connect: { id: user.groupId } }
              : undefined,
            demiGroup: user.demiGroupId 
              ? { connect: { id: user.demiGroupId } }
              : undefined
          }
        });
      }
      console.log(`${usersData.length} utilisateurs insérés avec succès`);
    } catch (error) {
      console.error('Erreur lors de l\'insertion des utilisateurs :', error);
      throw new Error('Échec de l\'insertion des utilisateurs');
    }
  }
}
