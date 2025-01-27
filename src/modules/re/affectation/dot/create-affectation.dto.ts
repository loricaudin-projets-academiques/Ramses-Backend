import { IsInt, IsPositive, IsNotEmpty } from 'class-validator';

export class CreateAffectationDto {
  @IsInt()
  @IsPositive()
  @IsNotEmpty({ message: 'L\'ID de l\'enseignant est requis et doit être positif' })
  enseignantId: number;

  @IsInt()
  @IsPositive()
  @IsNotEmpty({ message: 'L\'ID du cours est requis et doit être positif' })
  coursId: number;

  @IsInt()
  @IsPositive({ message: 'Le nombre d\'heures doit être un entier positif' })
  @IsNotEmpty()
  heures: number;
}
