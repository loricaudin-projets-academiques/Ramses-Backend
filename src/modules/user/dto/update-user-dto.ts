import { Role } from "@prisma/client";

export class EditUserDTO {
    readonly role?: Role;
    readonly groupId?: number;
    readonly profileDescription?: string;
}
