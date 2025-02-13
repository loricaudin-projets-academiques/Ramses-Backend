import { IsString, IsInt, IsNotEmpty, Min, IsOptional } from 'class-validator';

export class CreateMaquetteDto {
  @IsNotEmpty()
  @IsString()
  annee: string;

  @IsNotEmpty()
  @IsString()
  formation: string; 

  @IsNotEmpty()
  @IsInt()
  semestre: number;
}