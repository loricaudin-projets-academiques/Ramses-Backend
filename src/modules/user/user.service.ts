import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Note, Role, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDTO } from "./dto/create-user-dto";

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) { }

    async getAllStudentsWithRole(role: Role): Promise<User[] | null> {
        return this.prisma.user.findMany({
            where: { role },
            include: this.getIncludes()
        });
    }

    async getUsersByRole(role: Role): Promise<User[]> {
    return this.prisma.user.findMany({
        where: { role: role },
    });
    }

    /**
     * Permet d'obtenir un utilisateur selon son identifiant interne
     * @param id L'idéntifiant interne en ***number***
     * @returns Un ***User*** ou null si non trouvé sous forme de Promise
     */
    async getUserById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id: id },
            include: this.getIncludes()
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
            include: this.getIncludes()
        });
    }

    /**
     * Permet de créer et ajouter un utilisateur dans la base de données.
     * @param data Les données de l'utilisateur (identifiant CAS, nom, email et rôle)
     * @returns L'utilisateur récemment créé.
     */
    async createUser(data: CreateUserDTO): Promise<User> {
        data = this.refactorCreateDto(data);
        return this.prisma.user.create({
            data: data,
            include: this.getIncludes()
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
            include: this.getIncludes()
        })
    }

    async getUsersFilter(role?: Role, groupId?: number, take?: number): Promise<User[]> {
        const filters: Record<string, any> = {};

        if (role) filters.role = role;
        if (groupId) filters.groupId = groupId;

        return this.prisma.user.findMany({
            where: filters,
            take,
            include: this.getIncludes()
        });
    }

    async editUserRole(userId: string, role: Role) {
        await this.prisma.user.update({
            where: {
                id: userId
            },
            data: {
                role: role
            },
            include: this.getIncludes()
        });
    }

    async editUserGroup(userId: string, groupId: number | null) {
            await this.prisma.user.update({
                where: {
                    id: userId,
                },
                data: {
                    groupId: groupId,
                },
                include: this.getIncludes()
            });
    }

    async updateUserAdmin(id: string, data: CreateUserDTO): Promise<User> {
        data = this.refactorCreateDto(data);
        return this.prisma.user.update({
            where: { id },
            data: data,
            include: this.getIncludes()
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

    async getAllUsers(role?:Role): Promise<User[]> {
        return this.prisma.user.findMany({
            where: role ? { role } : {},
            include: this.getIncludes()
        })
    }

    async deleteUserById(id: string): Promise<User> {
        return this.prisma.user.delete({
            where: { id }
        })
    }

    async deleteAllDataUserByUserId(userId: string): Promise<void> {
        await this.prisma.$transaction(async (prisma) => {
          await prisma.absence.deleteMany({ where: { userId } });
          await prisma.grade.deleteMany({ where: { studentId: userId } });
          await prisma.availability.deleteMany({ where: { userId } });
          await prisma.schedule.deleteMany({ where: { teacherId: userId } });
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
    public async updateFirstName(userId: string, firstName: string): Promise<any> {
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                firstName: firstName
            }
        })
    }

    public async updateLastName(userId: string, lastName: string): Promise<any> {
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                lastName: lastName
            }
        })
    }

    public async updateEmail(userId: string, email: string): Promise<any> {
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                email: email
            }
        })
    }

    public async updateDateBorn(userId: string, dateBorn: Date): Promise<any> {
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


    async addManyUsersCSV(users: CreateUserDTO[]) {
        try {
            const cleanObject = (obj: CreateUserDTO) =>
                Object.fromEntries(Object.entries(obj).filter(([k, v]) => v !== null));

            // @ts-ignore
            const formattedUsers: CreateUserDTO[] = users.map(cleanObject);

            // Vérification que l'utilisateur n'existe pas déjà dans la base de données (en regardant l'email et le casId)
            const usersInDB: User[] = await this.prisma.user.findMany({
                where: {
                    email: {in: formattedUsers.map(u => u.email)},
                    casId: {in: formattedUsers.map(u => u.casId)}
                },
                include: this.getIncludes()
            });

            const emailsInDB = usersInDB.map(u => u.email)
            const casIdInDB = usersInDB.map(u => u.casId)

            let i = 0
            while (i < formattedUsers.length) {
                if (emailsInDB.includes(formattedUsers[i].email) || casIdInDB.includes(formattedUsers[i].casId)) {
                    console.log(formattedUsers[i])
                    formattedUsers.splice(i, 1)
                } else {
                    i++
                }
            }

            await this.prisma.user.createMany({
                data: formattedUsers
            });
            return await this.prisma.user.findMany({
                where: {
                    email: {in: formattedUsers.map(u => u.email)}
                },
                include: this.getIncludes()
            });
        } catch (error) {
            const message = `Erreur : ${error.message}`;
            throw new ConflictException(message);
        }
    }

    getRoleFromAffiliation(affiliation: string): Role | null {
        switch (affiliation.toLowerCase()) {
            case 'admin':
                return Role.ADMIN;
            case 'professeur':
            case 'teacher':
            case 'employee':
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

    checkPermissions(user: User, rolesToDenied: { roleToDenied: Role, httpException: any, message?: string, idToCheck?: string }[]): void {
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

    getIncludes() {
        return {
            absences: true,
            schedules: true,
            tutorStages: true,
            studentStages: true,
            sentMails: true,
            receivedMails: true,
            notes: true,
            group: true,
            secondRole: true,
            affectations: true,
            consent: true,
            availabilities: true,
            competences: true,
            grades: true,
            documents:true,
            disponibilites: true,
            notificationRgpd: true,
            notifications: true,
            OldPersonalData: true,
            rgpdLogs: true,
            receivedMessages: true,
            sentMessages: true,
        }
    }

    refactorCreateDto(data: CreateUserDTO) {
        // @ts-ignore
        if (data.dateBorn === '') {
            const { dateBorn, ...rest } = data;
            data = rest;
        }
        if (!data.groupId) {
            const { groupId, ...rest } = data;
            data = rest;
        } else {
            data.groupId = Number(data.groupId);
        }
        if (!data.secondRoleId) {
            const { secondRoleId, ...rest } = data;
            data = rest;
        } else {
            data.secondRoleId = Number(data.secondRoleId);
        }
        if (!data.resourceCode) {
            const { resourceCode, ...rest } = data;
            data = rest;
        } else {
            data.resourceCode = Number(data.resourceCode);
        }
        return data
    }


    async updateUserProfileDescription(id: string, newDescription: string): Promise<User> {
        const user = await this.prisma.user.findUnique({ where: { id } });

        if (!user) {
        throw new NotFoundException(`L'utilisateur avec l'ID ${id} n'existe pas !`);
        }

        return this.prisma.user.update({
            where: { id },
            data: { profileDescription: newDescription },
        });
    }



}
