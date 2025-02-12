import { Role } from "@prisma/client";

export class CreateUserDTO {
    readonly casId: string;
    readonly lastName: string;
    readonly firstName: string;
    readonly email: string;
    readonly role: Role;
    groupId?:number;
    secondRoleId?: number;
    readonly dateBorn?: Date;
    readonly status?: string;
    resourceCode?: number;


}