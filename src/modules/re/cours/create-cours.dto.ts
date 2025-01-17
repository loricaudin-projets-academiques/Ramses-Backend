import { IsString, IsNotEmpty, IsInt, IsIn } from 'class-validator';

export class CreateCoursDto {
  @IsString()
  @IsNotEmpty({ message: 'Le nom du cours est requis' })
  nom: string;

  @IsString()
  @IsNotEmpty({ message: 'Le type du cours est requis' })
  @IsIn(['CM', 'TD', 'TP'], { message: 'Le type doit être "CM", "TD" ou "TP"' })
  type: string;

  @IsInt()
  @IsNotEmpty({ message: 'L\'ID de la maquette est requis' })
  maquetteId: number;
}
