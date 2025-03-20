import { IsString, IsInt, IsNotEmpty, Min, IsOptional } from 'class-validator';

export class CreateMaquetteDto {
  @IsNotEmpty()
  @IsString()
  annee_id: number;

  @IsNotEmpty()
  @IsString()
  formation: string; 

  @IsNotEmpty()
  @IsInt()
  semestre_id: number;
}