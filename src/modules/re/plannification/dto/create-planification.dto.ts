import { IsInt, IsNotEmpty, Min, Max } from 'class-validator';

export class CreatePlanificationDto {
    @IsNotEmpty()
    @IsInt()
    ressourceId: number;

    @IsNotEmpty()
    @IsInt()
    @Min(1)
    @Max(53) // Maximum de semaines dans une année
    semaine: number;

    @IsInt()
    @Min(0)
    nbHeuresCM: number;

    @IsInt()
    @Min(0)
    nbHeuresTD: number;

    @IsInt()
    @Min(0)
    nbHeuresTP: number;
}
