import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {ExtensionRequestStatus, GradeSubmissionExtensionRequest, Group, Note, ResourceApogee, Semester} from '@prisma/client';
import {CreateNoteDto} from "./dto/create-note-dto";
import {GroupeService} from "../group/groupe.service";
import {CreateExtensionRequestDto} from "./dto/create-extension-request-dto";
import {UpdateExtensionRequestDto} from "./dto/update-extension-request-dto";
import {ExtensionRequestWithNote} from "./interfaces/extension-request-with-note.interface";

@Injectable()
export class NoteService {
    constructor(
        private prisma: PrismaService,
        private groupeService: GroupeService,
    ) {}

    async createNote(data: CreateNoteDto): Promise<Note> {
        data = this.refactorCreateDto(data);
        const group = await this.prisma.group.findUnique({
            where: {
                id: parseInt(data.groupId.toString()),
            },
        });
        if (!group) {
            throw new NotFoundException(
                `Le groupe ${data.groupId} est introuvable.`,
            );
        }
        const subject = await this.prisma.resourceApogee.findUnique({
            where: {
                id: parseInt(data.subjectId.toString()),
            },
        });
        if (!subject) {
            throw new NotFoundException(
                `Le sujet ${data.subjectId} est introuvable.`,
            );
        }
        const semester = group.semester;
        var datetest = new Date(data.testDateTime);
        const anneeSemestre = this.getSchoolYearPart(
            datetest,
            semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase(),
        );
        data.linkTomuss = await this.generateLink(
            group,
            `${anneeSemestre}/${semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase()}`,
            subject,
        );
        // data.linkTomuss = await this.generateLink(`${anneeSemestre}/${semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase()}`, , subject.label);
        return this.prisma.note.create({
            data,
            include: this.getIncludes(),
        });
    }

    async updateNote(id: number, data: CreateNoteDto): Promise<Note> {
        data = this.refactorCreateDto(data);
        return this.prisma.note.update({
            where: {
                id: id,
                assignedTeacherId: data.assignedTeacherId,
            },
            data,
            include: this.getIncludes(),
        });
    }

    async getNotesOfTeacher(
        teacherId: string,
        count?: boolean,
    ): Promise<Note[] | number> {
        const notes = await this.prisma.note.findMany({
            where: {
                assignedTeacherId: teacherId,
            },
            include: this.getIncludes(),
        });
        if (count) {
            return notes.length;
        }

        return notes;
    }

    async getNoteById(id: number): Promise<Note | null> {
        return this.prisma.note.findUnique({
            where: { id },
            include: this.getIncludes(),
        });
    }

    async deleteNoteById(id: number): Promise<Note> {
        return this.prisma.note.delete({
            where: { id },
        });
    }

    async getAllNotes(count?: boolean): Promise<Note[] | number> {
        const notes = await this.prisma.note.findMany({
            include: this.getIncludes(),
        });
        if (count) {
            return notes.length;
        }
        return notes;
    }

    async getNotesOfGroup(groupId: number, count?:boolean): Promise<Note[] | number> {
        const notes = await this.prisma.note.findMany({
            where: {
                groupId: parseInt(groupId.toString())
            },
            include: this.getIncludes()
        });
        if (count) {
            return notes.length
        }
        return notes
    }


        let identifiantgroup = '';
        let anneeSemestre = semestre;

        if (group.semester == 'ANNEE') {
            anneeSemestre = semestre.substring(0, 5) + 'Automne';
        }
        if (ressource.codeApogee.startsWith('UE')) {
            if (/G\d+/.test(groupName)) {
                identifiantgroup = '@_' + groupName.charAt(1);
            } else if (/RA\d+/.test(groupName)) {
                if (/RA\d+[AB]/.test(groupName))
                    identifiantgroup = '@_' + groupName.slice(-2, -1);
                else identifiantgroup = '@_' + groupName.slice(-1);
            } else if (/AGED/.test(groupName)) {
                identifiantgroup = '@_4';
            }

            if (/ASPE.*/.test(groupName)) {
                if (Number(ressource.label.charAt(2)) % 2 === 0) {
                    anneeSemestre = semestre.substring(0, 5) + 'Printemps';
                } else {
                    anneeSemestre = semestre.substring(0, 5) + 'Automne';
                }
            } else {
                if (Number(ressource.label.charAt(1)) % 2 === 0) {
                    anneeSemestre = semestre.substring(0, 5) + 'Printemps';
                } else {
                    anneeSemestre = semestre.substring(0, 5) + 'Automne';
                }
            }
        }
        if (
            group.semester === Semester.ANNEE &&
            anneeSemestre.substring(5) === 'Printemps'
        ) {
            anneeSemestre =
                (Number(anneeSemestre.substring(0, 4)) + 1).toString() +
                anneeSemestre.substring(4);
        }

        return (
            'https://tomuss.univ-lyon1.fr/' +
            anneeSemestre +
            '/' +
            ressource.codeApogee +
            identifiantgroup
        );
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
            data.isDeposited = false;
        }

        data.assignedTeacherId = data.assignedTeacherId;
        data.groupId = parseInt(data.groupId.toString());
        data.subjectId = parseInt(data.subjectId.toString());
        data.depositDateTime = new Date(data.depositDateTime);
        data.testDateTime = new Date(data.testDateTime);

        delete (data as any).assignedTeacher;
        delete (data as any).group;
        delete (data as any).subject;

        return data;
    }

    getIncludes() {
        return {
            assignedTeacher: true,
            group: {
                include: this.groupeService.getIncludes(),
            },
            subject: true,
        };
    }

    async createExtensionRequest(data: CreateExtensionRequestDto): Promise<ExtensionRequestWithNote> {
        if (data.comment === undefined) {
            data.comment = '';
        }
        if (!data.groupId) {
            throw new NotFoundException(`Le groupId est requis.`);
        }

        const group = await this.prisma.group.findUnique({
            where: {
                id: Number(data.groupId)
            }
        });

        if (!group) {
            throw new NotFoundException(`Le groupe ${data.groupId} est introuvable.`);
        }


        return this.prisma.gradeSubmissionExtensionRequest.create({
            data: {
                teacherId: data.teacherId,
                groupId: Number(data.groupId),
                currentDeadline: new Date(data.currentDeadline).toISOString(),
                requestedDeadline: new Date(data.requestedDeadline),
                comment: data.comment,
                status: ExtensionRequestStatus.PENDING
            },
            include: {
                teacher: true,
                group: true,
                admin: true
            }
        });
    }

    async updateExtensionRequest(id: number, data: UpdateExtensionRequestDto): Promise<ExtensionRequestWithNote> {
        const extensionRequest = await this.prisma.gradeSubmissionExtensionRequest.findUnique({
            where: {
                id: id
            }
        });

        if (!extensionRequest) {
            throw new NotFoundException(`La demande d'extension ${id} est introuvable.`);
        }

        const updatedRequest = await this.prisma.gradeSubmissionExtensionRequest.update({
            where: {
                id: id
            },
            data: {
                status: data.status as ExtensionRequestStatus,
                adminId: data.adminId,
                updatedAt: new Date()
            },
            include: {
                teacher: true,
                group: true,
                admin: true
            }
        });

        if (data.status === ExtensionRequestStatus.APPROVED) {
            const note = await this.prisma.note.findFirst({
                where: {
                    assignedTeacherId: extensionRequest.teacherId,
                    groupId: extensionRequest.groupId
                }
            });

            if (note) {
                await this.prisma.note.update({
                    where: {
                        id: note.id
                    },
                    data: {
                        depositDateTime: extensionRequest.requestedDeadline
                    }
                });
            }
        }

        const note = await this.prisma.note.findFirst({
            where: {
                assignedTeacherId: updatedRequest.teacherId,
                groupId: updatedRequest.groupId
            },
            include: {
                subject: true
            }
        });

        return {
            ...updatedRequest,
            note: note
        };
    }

    async getExtensionRequestById(id: number): Promise<ExtensionRequestWithNote | null> {
        const request = await this.prisma.gradeSubmissionExtensionRequest.findUnique({
            where: { id },
            include: {
                teacher: true,
                group: true,
                admin: true
            }
        });

        if (request) {
            const note = await this.prisma.note.findFirst({
                where: {
                    assignedTeacherId: request.teacherId,
                    groupId: request.groupId
                },
                include: {
                    subject: true
                }
            });

            return {
                ...request,
                note: note
            };
        }

        return request;
    }

    async getExtensionRequestsByTeacher(teacherId: string): Promise<ExtensionRequestWithNote[]> {
        const requests = await this.prisma.gradeSubmissionExtensionRequest.findMany({
            where: {
                teacherId: teacherId
            },
            include: {
                teacher: true,
                group: true,
                admin: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const requestsWithNotes = await Promise.all(
            requests.map(async (request) => {
                const note = await this.prisma.note.findFirst({
                    where: {
                        assignedTeacherId: request.teacherId,
                        groupId: request.groupId
                    },
                    include: {
                        subject: true
                    }
                });

                return {
                    ...request,
                    note: note
                };
            })
        );

        return requestsWithNotes;
    }

    async getAllExtensionRequests(): Promise<ExtensionRequestWithNote[]> {
        const requests = await this.prisma.gradeSubmissionExtensionRequest.findMany({
            include: {
                teacher: true,
                group: true,
                admin: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const requestsWithNotes = await Promise.all(
            requests.map(async (request) => {
                const note = await this.prisma.note.findFirst({
                    where: {
                        assignedTeacherId: request.teacherId,
                        groupId: request.groupId
                    },
                    include: {
                        subject: true
                    }
                });

                return {
                    ...request,
                    note: note
                };
            })
        );

        return requestsWithNotes;
    }

    async getPendingExtensionRequests(): Promise<ExtensionRequestWithNote[]> {
        const requests = await this.prisma.gradeSubmissionExtensionRequest.findMany({
            where: {
                status: ExtensionRequestStatus.PENDING
            },
            include: {
                teacher: true,
                group: true,
                admin: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const requestsWithNotes = await Promise.all(
            requests.map(async (request) => {
                const note = await this.prisma.note.findFirst({
                    where: {
                        assignedTeacherId: request.teacherId,
                        groupId: request.groupId
                    },
                    include: {
                        subject: true
                    }
                });

                return {
                    ...request,
                    note: note
                };
            })
        );

        return requestsWithNotes;
    }
}
