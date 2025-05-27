/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs/promises'; // Utilisation de la version asynchrone
import { CalendarService } from '../modules/edt/calendar/calendar.service';
import { DateTime } from 'luxon';
import { Access, Role, User } from '@prisma/client';
import { RoleService } from '../modules/role/role.service';
import { AccessService } from '../modules/access/access.service';
import { UserService } from '../modules/user/user.service';

@Injectable()
export class InitService {
    constructor(
        private prisma: PrismaService,
        private calendar: CalendarService,
        private roleService: RoleService,
        private accessService: AccessService,
        private userService: UserService,
    ) {}

    async init() {
        try {
            const groupsData = JSON.parse(
                await fs.readFile('./src/init/groups.json', 'utf-8'),
            ).groups;
            const teachersData = JSON.parse(
                await fs.readFile('./src/init/teachers.json', 'utf-8'),
            ).teachers;
            const roomsData = JSON.parse(
                await fs.readFile('./src/init/room.json', 'utf-8'),
            ).rooms;
            const resourcesData = JSON.parse(
                await fs.readFile('./src/init/resourcesapogee.json', 'utf-8'),
            ).resources;

            for (const resource of resourcesData) {
                await this.prisma.resourceApogee.create({
                    data: {
                        codeApogee: resource.codeapogee,
                        label: resource.label,
                    },
                });
            }

            for (const group of groupsData) {
                await this.prisma.group.upsert({
                    where: {
                        resourceCode: group.resourceCode,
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
                            connect: group.resourceModules.map((codeApogee) => ({
                                codeApogee
                            })),
                        },
                    },
                });
            }

            /* for (const teacher of teachersData) {
      // for (const group of groupsData) {
      //   await this.prisma.group.upsert({
      //     where: {
      //       resourceCode: group.resourceCode,
      //     },
      //     update: {
      //       name: group.name,
      //       semester: group.semester,
      //     },
      //     create: {
      //       resourceCode: group.resourceCode,
      //       name: group.name,
      //       semester: group.semestre,
      //       resourceModules: {
      //         connect: group.resourceModules.map((id) => ({ id })),
      //       },
      //     },
      //   })
      // }

      /* for (const teacher of teachersData) {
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
      } */

      for (const room of roomsData) {
        await this.prisma.room.upsert({
          where: { resourceId: Number(room.id) },
          update: { name: room.nom }, // Update existing room
          create: { resourceId: Number(room.id), name: room.nom, type: room.type },
        });
      }

      // await this.insertCompanies();
      // await this.insertContactEmployee();
      await this.insertUsers();
      await this.insertSchedule();
      // await this.insertOffers();
      await this.insertRole();
      await this.insertAccess();
      await this.insertRelationUserRole();
      await this.insertRelationRolesAccess();

      console.log('Initialisation terminée avec succès !');
    } catch (error) {
      console.error('Erreur lors de l'insertion des données :', error);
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
      const scheduleLinkApi = `https://adelb.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=${group.resourceCode}&projectId=0&calType=ical&firstDate=2025-03-01&lastDate=2025-06-01`;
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

        const startTimeLocal = DateTime.fromISO(event.start, { zone: "utc" })
          .setZone("Europe/Paris")
          .toJSDate();
        const endTimeLocal = DateTime.fromISO(event.end, { zone: "utc" })
          .setZone("Europe/Paris")
          .toJSDate();

        if (group[0] != undefined && room[0] !== undefined && user !== null) {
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
          if (room[0] !== undefined && group[0] != undefined) {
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
      console.log("group : " + group.name)
    }
    console.log('Données des emplois du temps insérées avec succès !');
  }

  // async insertOffers() {
  //   try {
  //     const offersData = JSON.parse(await fs.readFile('./src/init/offers.json', 'utf-8'));

  //     for (const offer of offersData) {
  //       await this.prisma.offer.create({
  //         data: {
  //           title: offer.title,
  //           description: offer.description,
  //           location: offer.location,
  //           contractType: offer.contractType,
  //           startDate: new Date(offer.startDate),
  //           duration: offer.duration,
  //           status: offer.status,
  //           student: offer.studentId ? { connect: { id: offer.studentId } } : undefined,
  //           company: offer.company_id ? { connect: { id_company: offer.company_id } } : undefined,
  //         }
  //       });
  //     }

  //     console.log(`${offersData.length} offres insérées avec succès`);
  //   } catch (error) {
  //     console.error('Erreur lors de l\'insertion des offres :', error);
  //     throw new Error('Échec de l\'insertion des offres');
  //   }
  // }

    async delete() {
        try {
            await this.prisma.offer.deleteMany({});
            await this.prisma.schedule.deleteMany({});
            await this.prisma.user.deleteMany({});
            await this.prisma.group.deleteMany({});
            await this.prisma.room.deleteMany({});
            await this.prisma.company.deleteMany({});
            await this.prisma.resourceApogee.deleteMany({});
            await this.prisma.contactEmployee.deleteMany({});
            console.log('Données supprimées avec succès !');
        } catch (error) {
            console.error('Erreur lors de la suppression des données :', error);
            throw new Error('Une erreur est survenue lors de la suppression');
        }
    }

    

    async insertUsers() {
        try {
            const usersData = JSON.parse(
                await fs.readFile('./src/init/users.json', 'utf-8'),
            );

            // Vérification que l'utilisateur n'existe pas déjà dans la base de données (en regardant l'email et le casId)
            const usersInDB: User[] = await this.prisma.user.findMany({
                where: {
                    email: { in: usersData.users.map((u) => u.email) },
                },
            });

            const emailsInDB = usersInDB.map((u) => u.email);
            const casIdInDB = usersInDB.map((u) => u.casId);

            for (const user of usersData.users) {
                if (
                    !emailsInDB.includes(user.email) &&
                    !casIdInDB.includes(user.casId)
                ) {
                    await this.prisma.user.create({
                        data: {
                            id: user.id,
                            firstName: user.firstName,
                            lastName: user.lastName,
                            email: user.email,
                            role: user.role,
                            casId: user.casId || null,
                            dateBorn: user.dateBorn || new Date(),
                            resourceCode: user.resourceCode || null,
                            profileDescription: user.profileDescription || null,
                        },
                    });
                }
            }
            console.log(`${usersData.length} utilisateurs insérés avec succès`);
        } catch (error) {
            console.error(
                "Erreur lors de l'insertion des utilisateurs :",
                error,
            );
            throw new Error("Échec de l'insertion des utilisateurs");
        }
    }

    async insertCompanies() {
        const companiesData = await fs.readFile(
            './src/init/companies.json',
            'utf-8',
        );
        const companies = JSON.parse(companiesData);

        for (const company of companies) {
            await this.prisma.company.create({
                data: {
                    id_company: company.id,
                    name: company.name,
                    address: company.address,
                    naf_code: company.naf_code,
                    validated: company.validated,
                    blacklisted: company.blacklisted,
                },
            });
        }

        console.log(`${companies.length} entreprises insérées avec succès`);
    }

    async insertContactEmployee() {
        const contactsData = await fs.readFile(
            './src/init/contactemployee.json',
            'utf-8',
        );
        const contacts = JSON.parse(contactsData);

        for (const contact of contacts) {
            await this.prisma.contactEmployee.create({
                data: {
                    contact_id: contact.id,
                    name: contact.name,
                    email: contact.email,
                    phone: contact.phone,
                    status: contact.status,
                    company_id: contact.company_id,
                },
            });
        }

        console.log(`${contacts.length} contacts insérés avec succès`);
    }

  async insertRole() {
    const dataRoles = await fs.readFile('./src/init/roles.json', 'utf-8');
    const roles = JSON.parse(dataRoles).roles;
    for (const role of roles) {
      await this.roleService.createRole(role.name);
    }
  }

  async insertAccess() {
    const dataAccess = await fs.readFile('./src/init/access.json', 'utf-8');
    const access = JSON.parse(dataAccess).access;
    for (const acces of access){
      await this.prisma.access.create({
        data: {
          name: acces.name,
          description: acces.description,
        }
      })
    }
  }

  async insertRelationRolesAccess() {
    const dataRelations = await fs.readFile('./src/init/relationrolesaccess.json', 'utf-8');
    const relations = JSON.parse(dataRelations).relationRolesAccess;
    for (const relation of relations) {
      const role: Role = await this.roleService.getRoleByName(relation.roleName);
      const access: Access = await this.accessService.getAccessByName(relation.accessName);
      await this.roleService.addAccessAtRole(access.id, role.id);
    }
  }

  async insertRelationUserRole() {
    const dataRelations = await fs.readFile('./src/init/relationusersroles.json', 'utf-8');
    const relations = JSON.parse(dataRelations).relationUsersRoles;
    for (const relation of relations) {
      const role: Role = await this.roleService.getRoleByName(relation.roleName);
      const user: User = await this.userService.getUserByCasId(relation.userCasId);
      await this.roleService.addUserAtRole(user.id, role.id);
    }
  }

  async insertAbsence() {
    try {
      const absencesData = JSON.parse(
        await fs.readFile('./src/init/absences.json', 'utf-8'),
      );

      for (const absence of absencesData.absences) {
        await this.prisma.absence.create({
          data: {
            dateDebut: new Date(absence.dateDebut),
            dateFin: new Date(absence.dateFin),
            justification: absence.justification || null,
            status: absence.status || 'PENDING',
            userId: absence.userId,
            justificationURL: absence.justificationURL || null,
            autoGenerated: absence.autoGenerated || false,
          },
        });
      }
      console.log(`${absencesData.absences.length} absences insérées avec succès`);
    } catch (error) {
      console.error('Erreur lors de l\'insertion des absences :', error);
      throw new Error('Échec de l\'insertion des absences');
    }
  }
}
