import { IsInt, IsString, IsNotEmpty } from 'class-validator';

export class CreateMaquetteDto {
  @IsInt()
  @IsNotEmpty()
  annee: number;

  @IsString()
  @IsNotEmpty()
  formation: string;
}
