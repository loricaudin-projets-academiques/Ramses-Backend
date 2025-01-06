import { PartialType } from '@nestjs/mapped-types';
import { CreateEnseignantDto } from './create-enseignant.dto';

export class UpdateEnseignantDto extends PartialType(CreateEnseignantDto) {
  competences?: string[]; // Facultatif, car une mise à jour peut ne pas inclure de compétences
}


