import { Semester } from '@prisma/client';

export class CreateGroupeDto {
    readonly name: string;
    readonly semester: Semester;
    readonly resourceCode?: number;
}
