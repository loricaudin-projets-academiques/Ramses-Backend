import { Semester } from '@prisma/client';

export class UpdateGroupeDto {
    readonly name: string;
    readonly semester: Semester;
}
