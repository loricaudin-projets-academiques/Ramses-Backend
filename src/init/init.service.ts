/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as fs from 'fs/promises'; // Utilisation de la version asynchrone
import { CalendarService } from 'src/modules/edt/calendar/calendar.service';
import { DateTime } from 'luxon';
import { User } from '@prisma/client';

@Injectable()
export class InitService {
    constructor(
        private prisma: PrismaService,
        private calendar: CalendarService,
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

            console.log('Creating resources...');
            // Create resources and store their database IDs
            const resourceMap = new Map();
            for (const resource of resourcesData) {
                const createdResource = await this.prisma.resourceApogee.create(
                    {
                        data: {
                            codeApogee: resource.codeapogee,
                            label: resource.label,
                        },
                    },
                );
                // Store mapping between original ID in JSON and new database ID
                resourceMap.set(resource.id, createdResource.id);
            }

            console.log('Creating groups...');
            for (const group of groupsData) {
                // Create group without attempting to connect resourceModules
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
                        // Remove the resourceModules connection
                    },
                });
            }

            // Now connect groups to resources in a separate step
            console.log('Connecting groups to resources...');
            for (const group of groupsData) {
                if (group.resourceModules && group.resourceModules.length > 0) {
                    // Get the created group
                    const createdGroup = await this.prisma.group.findUnique({
                        where: { resourceCode: group.resourceCode },
                    });

                    if (createdGroup) {
                        // Get actual resource IDs from our mapping
                        const resourceIds = group.resourceModules
                            .filter((id) => resourceMap.has(id))
                            .map((id) => resourceMap.get(id));

                        if (resourceIds.length > 0) {
                            // Update the group with connections
                            await this.prisma.group.update({
                                where: { id: createdGroup.id },
                                data: {
                                    resourceModules: {
                                        connect: resourceIds.map((id) => ({
                                            id,
                                        })),
                                    },
                                },
                            });
                        }
                    }
                }
            }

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
                            connect: group.resourceModules.map((id) => ({
                                id,
                            })),
                        },
                    },
                });
            }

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
                    create: {
                        resourceId: Number(room.id),
                        name: room.nom,
                        type: 'CLASSROOM',
                    },
                });
            }

            await this.insertUsers();
            await this.insertCompanies();
            await this.insertContactEmployee();
            this.insertOffers();
            this.insertSchedule();

            console.log('Initialisation terminée avec succès !');
        } catch (error) {
            console.error('Erreur lors de l’insertion des données :', error);
            throw new Error("Une erreur est survenue lors de l'initialisation");
        }
    }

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

    async insertSchedule() {
        // Récupérer tous les utilisateurs une seule fois
        const groups = await this.prisma.group.findMany();

        for (const group of groups) {
            const scheduleLinkApi = `https://adelb.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=${group.resourceCode}&projectId=0&calType=ical&firstDate=2024-08-19&lastDate=2025-08-01`;

            // Vérifier si parseICS nécessite une requête HTTP
            const icsData = await fetch(scheduleLinkApi).then((res) =>
                res.text(),
            );
            const tabSchedule = this.calendar.parseICS(icsData);

            for (const event of tabSchedule) {
                const primaryRoom = event.location.split(/[,\s]+/)[0];
                const fullName =
                    event.description.split('\n')[1] ||
                    event.description.split('\n')[0];
                const emailName =
                    fullName.split(' ')[1] + '.' + fullName.split(' ')[0];
                const groupName = event.description
                    .split(fullName)[0]
                    .split('\n')
                    .join('')
                    .toString();

                const group = await this.prisma.group.findMany({
                    where: { name: groupName },
                });

                const room = await this.prisma.room.findMany({
                    where: { name: primaryRoom },
                });

                const user = await this.prisma.user.findUnique({
                    where: {
                        email: `${emailName
                            .toLowerCase()
                            .replace(/ /g, '-')
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '')}@univ-lyon1.fr`,
                    },
                });

                const startTimeLocal = DateTime.fromISO(event.start, {
                    zone: 'utc',
                })
                    .setZone('Europe/Paris')
                    .toJSDate();
                const endTimeLocal = DateTime.fromISO(event.end, {
                    zone: 'utc',
                })
                    .setZone('Europe/Paris')
                    .toJSDate();

                if (
                    group[0] != undefined &&
                    room[0] !== undefined &&
                    user !== null
                ) {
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
                    if (room[0] !== undefined && group[0] != undefined) {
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
        console.log('Données des emplois du temps insérées avec succès !');
    }

    async insertOffers() {
        try {
            const offersData = JSON.parse(
                await fs.readFile('./src/init/offers.json', 'utf-8'),
            );

            // Get all existing user IDs for validation
            const existingUsers = await this.prisma.user.findMany({
                select: { id: true },
            });
            const existingUserIds = new Set(
                existingUsers.map((user) => user.id),
            );

            // Get all existing company IDs for validation
            const existingCompanies = await this.prisma.company.findMany({
                select: { id_company: true },
            });
            const existingCompanyIds = new Set(
                existingCompanies.map((company) => company.id_company),
            );

            for (const offer of offersData) {
                // Create base offer data without relations
                const offerData = {
                    title: offer.title,
                    description: offer.description,
                    location: offer.location,
                    contractType: offer.contractType,
                    startDate: new Date(offer.startDate),
                    duration: offer.duration,
                    status: offer.status || 'OPEN',
                };

                // Only connect student if the student ID exists
                if (offer.studentId && existingUserIds.has(offer.studentId)) {
                    offerData['student'] = {
                        connect: { id: offer.studentId },
                    };
                }

                // Only connect company if the company ID exists
                if (
                    offer.company_id &&
                    existingCompanyIds.has(offer.company_id)
                ) {
                    offerData['company'] = {
                        connect: { id_company: offer.company_id },
                    };
                }

                // Create offer with validated connections
                await this.prisma.offer.create({
                    data: offerData,
                });
            }

            console.log(`${offersData.length} offres insérées avec succès`);
        } catch (error) {
            console.error("Erreur lors de l'insertion des offres :", error);
            throw new Error("Échec de l'insertion des offres");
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
                    email: { in: usersData.map((u) => u.email) },
                },
            });

            const emailsInDB = usersInDB.map((u) => u.email);
            const casIdInDB = usersInDB.map((u) => u.casId);

            let i = 0;

            for (const user of usersData) {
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
}
