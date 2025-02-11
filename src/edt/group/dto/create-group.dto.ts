import {Semester} from "@prisma/client";

export class CreateGroupDto {
    name: string;
    semester?: Semester
}
  