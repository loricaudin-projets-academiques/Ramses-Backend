import { IsString, IsInt, IsNotEmpty } from 'class-validator';

export class CreateMaquetteDto {
    @IsNotEmpty()
    @IsInt()
    annee_id: number;

    @IsNotEmpty()
    @IsString()
    formation: string;

    @IsNotEmpty()
    @IsInt()
    semestre_id: number;
}
