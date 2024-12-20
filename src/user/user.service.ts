import {Injectable, UnauthorizedException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {Note, Role, User} from '@prisma/client';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) {}

    async getUserWithSession(session:Record<string, any>): Promise<User | null> {
        const cas_user = session.cas_user;

        if (!cas_user || !cas_user.user) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }
        return await this.getUserByCasId(cas_user.user);

    }

    async getUserById(id: number): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
        });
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
        role: string;
    }): Promise<User> {

        return this.prisma.user.create({
            data: {
                casId: data.casId,
                name: data.name,
                email: data.email,
                role: getRoleFromAffiliation(data.role),
            },
        });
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
function getRoleFromAffiliation(affiliation: string): Role | null {
    switch (affiliation.toLowerCase()) {
        case 'admin':
            return Role.ADMIN;
        case 'teacher':
            return Role.TEACHER;
        case 'student':
            return Role.STUDENT;
        case 'staff':
            return Role.STAFF;
        default:
            return null;
    }
}