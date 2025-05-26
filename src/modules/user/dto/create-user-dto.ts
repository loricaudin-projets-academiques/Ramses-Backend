import { Role } from '@prisma/client';

export class CreateUserDTO {
    readonly userId: string;
    readonly casId: string;
    readonly lastName: string;
    readonly firstName: string;
    readonly email: string;
    readonly role: Role[];
    groupId?: number;
    readonly dateBorn?: Date;
    readonly status?: string;
    resourceCode?: number;
}
