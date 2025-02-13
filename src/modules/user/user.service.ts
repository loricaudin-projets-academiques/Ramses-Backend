import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Note, Role, User } from '@prisma/client';
import { CreateUserDTO } from "./dto/create-user-dto";

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) { }

    async getAllStudentsWithRole(role: Role): Promise<User[] | null> {
        return this.prisma.user.findMany({
            where: { role },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        });
    }


    /**
     * Permet d'obtenir un utilisateur selon son identifiant interne
     * @param id L'idéntifiant interne en ***number***
     * @returns Un ***User*** ou null si non trouvé sous forme de Promise
     */
    async getUserById(id: number): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        });
    }

    /**
     * Permet d'obtenir un utilisateur selon son identifiant universitaire
     * @param casId l'identifiant universitaire (ex: p123456789, nom.prenom, etc...)
     * @returns Un ***User*** ou null si non trouvé sous forme de Promise
     */
    async getUserByCasId(casId: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { casId },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        });
    }

    /**
     * Permet de créer et ajouter un utilisateur dans la base de données.
     * @param data Les données de l'utilisateur (identifiant CAS, nom, email et rôle)
     * @returns L'utilisateur récemment créé.
     */
    async createUser(data: CreateUserDTO): Promise<User> {
        return this.prisma.user.create({
            data: {
                casId: data.casId,
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                role: data.role,
                groupId: data.groupId ? Number(data.groupId) : null,
                secondRoleId: data.secondRoleId ? Number(data.secondRoleId) : null,
            },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        });
    }

    /**
     * Récupère les utilisateurs faisant partie d'un groupe
     * @param groupId Identifiant interne du groupe en ***number***
     * @returns Une liste d'utilisateur ***User*** ou null sous forme de *Promise*
     */
    async getUsersInGroupById(groupId: number): Promise<User[] | null> {
        return this.prisma.user.findMany({
            where: { groupId },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        })
    }

    async getUsersFilter(role?: Role, groupId?: number, take?: number): Promise<User[]> {
        const filters: Record<string, any> = {};

        if (role) filters.role = role;
        if (groupId) filters.groupId = groupId;

        return this.prisma.user.findMany({
            where: filters,
            take,
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        });
    }

    async editUserRole(userId: number, role: Role) {
        await this.prisma.user.update({
            where: {
                id: userId
            },
            data: {
                role: role
            },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        });
    }

    async editUserGroup(userId: number, groupId: number | null) {
        await this.prisma.user.update({
            where: {
                id: userId,
            },
            data: {
                groupId: groupId,
            },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        });
    }

    async updateUserAdmin(id: number, data: CreateUserDTO): Promise<User> {
        return this.prisma.user.update({
            where: { id },
            data: {
                role: data.role,
                casId: data.casId,
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                groupId: data.groupId ? Number(data.groupId) : null,
                secondRoleId: data.secondRoleId ? Number(data.secondRoleId) : null,
            },
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        })
    }

    async getUserWithSession(session: Record<string, any>): Promise<User | null> {
        const casId = session.casId;

        if (!casId) {
            return null;
        }
        return await this.getUserByCasId(casId);
    }

    async removeUserSession(session: Record<string, any>): Promise<void> {
        session.casId = undefined;
    }

    async getAllUsers(): Promise<User[]> {
        return this.prisma.user.findMany({
            include: {
                absences: true,
                schedules: true,
                tutorStages: true,
                studentStages: true,
                sentMails: true,
                receivedMails: true,
                notes: true,
                group: true,
                secondRole: true,
            }
        })
    }

    async deleteUserById(id: number): Promise<User> {
        return this.prisma.user.delete({
            where: { id }
        })
    }

    async deleteAllDataUserByUserId(userId: number): Promise<void> {
        await this.prisma.$transaction(async (prisma) => {
          await prisma.absence.deleteMany({ where: { userId } });
          await prisma.grade.deleteMany({ where: { studentId: userId } });
          await prisma.availability.deleteMany({ where: { userId } });
          await prisma.schedule.deleteMany({ where: { teacherId: userId } });
          await prisma.stage.deleteMany({ where: { studentId: userId } });
          await prisma.stage.deleteMany({ where: { tutorId: userId } });
          await prisma.stageCandidature.deleteMany({ where: { userId } });
          await prisma.mail.deleteMany({ where: { senderId: userId } });
          await prisma.mail.deleteMany({ where: { recipientId: userId } });
          await prisma.notification.deleteMany({ where: { userId } });
          await prisma.rgpdLog.deleteMany({ where: { userId } });
          await prisma.availability.deleteMany({ where: { userId } });
          await prisma.oldPersonalData.deleteMany({ where: { userId } });
          await prisma.consentLog.deleteMany({ where: { userId } });
          await prisma.notificationRgpd.deleteMany({ where: { userId } });
          await prisma.messageRgpd.deleteMany({ where: { senderId: userId } });
          await prisma.messageRgpd.deleteMany({ where: { receiverId: userId } });
    
          await prisma.user.delete({ where: { id: userId } });
        });
      }

    //################################## Methode pour le RGPD ##################################\\
    public async updateFirstName(userId: number, firstName: string): Promise<any> {
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                firstName: firstName
            }
        })
    }

    public async updateLastName(userId: number, lastName: string): Promise<any> {
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                lastName: lastName
            }
        })
    }

    public async updateEmail(userId: number, email: string): Promise<any> {
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                email: email
            }
        })
    }

    public async updateDateBorn(userId: number, dateBorn: Date): Promise<any> {
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                dateBorn: new Date(dateBorn),
            }
        })
    }

    public async getAllUserAdmin(): Promise<User[]> {
        return this.prisma.user.findMany({
            where: {
                role: 'ADMIN'
            }
        });
    }
    //################################## Methode pour le RGPD ##################################\\


    async addManyUsers(users: CreateUserDTO[]) {
        try {
            const cleanObject = (obj: Record<string, any>) =>
                Object.fromEntries(Object.entries(obj).filter(([_, v]) => v !== null));

            // @ts-ignore
            const formattedUsers: CreateUserDTO[] = users.map(cleanObject);

            return await this.prisma.user.createMany({
                data: formattedUsers
            });
        } catch (error) {
            const message = `Erreur venant de la colonne ${error.meta.field_name} : `;
            throw new ConflictException(message);
        }
    }

    getRoleFromAffiliation(affiliation: string): Role | null {
        switch (affiliation.toLowerCase()) {
            case 'admin':
                return Role.ADMIN;
            case 'professeur':
            case 'teacher':
                return Role.TEACHER;
            case 'etudiant':
            case 'student':
                return Role.STUDENT;
            case 'staff':
                return Role.STAFF;
            default:
                return null;
        }
    }

    checkPermissions(user: User, rolesToDenied: { roleToDenied: Role, httpException: any, message?: string, idToCheck?: number }[]): void {
        rolesToDenied.forEach(roleToDenied => {
            if (user.role === roleToDenied.roleToDenied) {
                if (roleToDenied.idToCheck) {
                    if (roleToDenied.idToCheck !== user.id) {
                        throw new roleToDenied.httpException(roleToDenied.message ? roleToDenied.message : 'Vous n\'avez pas accès à cette espace');
                    }
                } else {
                    throw new roleToDenied.httpException(roleToDenied.message ? roleToDenied.message : 'Vous n\'avez pas accès à cette espace');
                }
            }
        })
    }


}
