import { Role } from "@prisma/client";

export class CreateUserDTO {
    readonly casId: string;
    readonly name: string;
    readonly email: string;
    readonly role: Role;
}