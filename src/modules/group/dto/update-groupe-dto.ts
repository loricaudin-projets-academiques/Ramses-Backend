import { IsOptional, IsString, IsEnum, IsDateString } from 'class-validator';
import { Semester } from '@prisma/client';

export class UpdateGroupeDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsEnum(Semester)
    semester?: Semester;

    @IsOptional()
    @IsDateString()
    notesDeadline?: string;
}
