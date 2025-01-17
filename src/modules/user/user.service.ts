import {Injectable, NotFoundException, UnauthorizedException} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {Note, Role, User} from '@prisma/client';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) {}

    async getUserWithSession(session:Record<string, any>): Promise<User | null> {
        const casId = session.casId;
        if (!casId) {
            return null;
        }
        return await this.getUserByCasId(casId);
    }

    async removeUserSession(session:Record<string, any>): Promise<void> {
        session.casId = undefined;
    }

    async getUserByCasId(casId: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { casId },
        });
    }
    async createUser(data: {
        casId: string;
        name: string;
        email: string;
        role: Role;
    }): Promise<User> {

        return this.prisma.user.create({
            data: {
                casId: data.casId,
                name: data.name,
                email: data.email,
                role: data.role,
            },
        });
    }
    getRoleFromAffiliation(affiliation: string): Role | null {
        switch (affiliation.toLowerCase()) {
            case 'admin':
                return Role.ADMIN;
            case 'teacher':
                return Role.PROFESSEUR;
            case 'student':
                return Role.ETUDIANT;
            case 'staff':
                return Role.STAFF;
            default:
                return null;
        }
    }
    checkPermissions(user:User, rolesToDenied: { role: Role, httpException: any, message?: string, idToCheck?: number }[]): void {
        rolesToDenied.forEach(roleToDenied => {
            if (user.role === roleToDenied.role) {
                if (roleToDenied.idToCheck) {
                    if (roleToDenied.idToCheck !== user.id) {
                        throw new roleToDenied.httpException(roleToDenied.message ? roleToDenied.message :'Vous n\'avez pas accès à cette espace');
                    }
                } else {
                    throw new roleToDenied.httpException(roleToDenied.message ? roleToDenied.message :'Vous n\'avez pas accès à cette espace');
                }
            }
        })
    }

}
