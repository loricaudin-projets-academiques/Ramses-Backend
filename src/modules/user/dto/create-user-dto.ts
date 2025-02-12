import { Role } from "@prisma/client";

export class CreateUserDTO {
    readonly casId: string;
    readonly lastName: string;
    readonly firstName: string;
    readonly email: string;
    readonly role: Role;
    readonly groupId?:number;
    readonly secondRoleId?: number;
    readonly dateBorn?: Date;
    readonly status?: string;
    readonly resourceCode?: number;


}