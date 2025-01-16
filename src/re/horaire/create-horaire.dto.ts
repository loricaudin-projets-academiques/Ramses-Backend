import { IsInt, IsString, IsNotEmpty, Matches } from 'class-validator';

export class CreateHoraireDto {
  @IsInt()
  @IsNotEmpty({ message: 'L\'ID de l\'enseignant est requis' })
  enseignantId: number;

  @IsInt()
  @IsNotEmpty({ message: 'L\'ID du cours est requis' })
  coursId: number;

  @IsString()
  @IsNotEmpty({ message: 'Le jour est requis' })
  @Matches(/^(Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)$/, {
    message: 'Le jour doit être un jour valide (Lundi à Dimanche)',
  })
  jour: string;

  @IsString()
  @IsNotEmpty({ message: 'L\'heure de début est requise' })
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'L\'heure de début doit être au format HH:mm',
  })
  debut: string;

  @IsString()
  @IsNotEmpty({ message: 'L\'heure de fin est requise' })
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'L\'heure de fin doit être au format HH:mm',
  })
  fin: string;

  @IsInt()
  @IsNotEmpty({ message: 'Le numéro de semaine est requis' })
  semaine: number;
}
