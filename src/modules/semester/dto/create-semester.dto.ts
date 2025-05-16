import { IsInt, IsNotEmpty, Min, Max } from 'class-validator';

export class CreateSemesterDto {
    @IsInt()
    @IsNotEmpty()
    @Min(1)
    @Max(12)
    semesterNumber: number;
}
