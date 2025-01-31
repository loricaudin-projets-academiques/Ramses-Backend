import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, User } from '@prisma/client';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) { }

    async getUserWithSession(session: Record<string, any>): Promise<User | null> {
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
        firstName: string;
        lastName: string;
        email: string;
        role: Role;
        dateBorn: Date
    }): Promise<User> {
        return this.prisma.user.create({
            data: {
                casId: data.casId,
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                role: data.role,
                dateBorn: data.dateBorn
            },
        });
    }

    checkPermissions(user: User, rolesToDenied: { role: Role, httpException: any, message?: string, idToCheck?: number }[]): void {
        rolesToDenied.forEach(roleToDenied => {
            if (user.role === roleToDenied.role) {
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

    public async updateFirstName(userId : number, firstName : string) : Promise<any> {
        return this.prisma.user.update({
            where : {id : userId}, 
            data : {
                firstName : firstName
            }
        })
    }

    public async updateLastName(userId : number, lastName : string) : Promise<any> {
        return this.prisma.user.update({
            where : {id : userId}, 
            data : {
                lastName : lastName
            }
        })
    }

    public async updateEmail(userId : number, email : string) : Promise<any> {
        return this.prisma.user.update({
            where : {id : userId}, 
            data : {
                email : email
            }
        })
    }

    public async updateDateBorn(userId : number, dateBorn : Date) : Promise<any> {
        return this.prisma.user.update({
            where : {id : userId}, 
            data : {
                dateBorn : new Date(dateBorn) ,
            }
        })
    }
}
