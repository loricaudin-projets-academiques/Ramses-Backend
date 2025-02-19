import { PartialType } from '@nestjs/mapped-types';
import { CreateMaquetteDto } from './create-maquette.dto';

export class UpdateMaquetteDto extends PartialType(CreateMaquetteDto) {}

