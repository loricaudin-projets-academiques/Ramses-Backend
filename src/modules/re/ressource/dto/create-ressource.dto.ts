import { IsString, IsInt, IsNotEmpty, Min, IsOptional } from 'class-validator';

export class CreateRessourceDto {
    @IsNotEmpty()
    @IsString()
    code: string;

    @IsNotEmpty()
    @IsString()
    nom: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsInt()
    @Min(0)
    heuresCM: number;

    @IsInt()
    @Min(0)
    heuresTD: number;

    @IsInt()
    @Min(0)
    heuresTP: number;

    @IsInt()
    @IsNotEmpty()
    maquetteId: number;

    @IsOptional()
    teacherId?: string;
}
