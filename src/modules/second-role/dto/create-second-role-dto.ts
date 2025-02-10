import {Role} from "@prisma/client";

export class CreateSecondRoleDto {
    readonly name: string;
    readonly mainRole: Role
}


