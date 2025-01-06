import { IsString, IsNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class DisponibiliteDto {
  @IsString()
  @IsNotEmpty()
  jour: string; // Exemple : "lundi"

  @IsString()
  @IsNotEmpty()
  debut: string; // Exemple : "08:00"

  @IsString()
  @IsNotEmpty()
  fin: string; // Exemple : "12:00"
}

export class CreateEnseignantDto {
  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsNotEmpty()
  prenom: string;

  @IsString()
  @IsNotEmpty()
  type: string; // permanent ou vacataire

  @IsArray()
  @IsString({ each: true }) // Chaque élément doit être une chaîne
  competences: string[];

  @IsArray()
  @ValidateNested({ each: true }) // Valide chaque objet DisponibiliteDto
  @Type(() => DisponibiliteDto) // Transforme les objets en DisponibiliteDto
  disponibilites: DisponibiliteDto[];
}

