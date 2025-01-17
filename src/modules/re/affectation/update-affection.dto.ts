import { PartialType } from '@nestjs/mapped-types';
import { CreateAffectationDto } from './create-affectation.dto';
import { IsOptional, IsInt, IsPositive } from 'class-validator';

export class UpdateAffectationDto extends PartialType(CreateAffectationDto) {
  @IsOptional()
  @IsInt()
  @IsPositive({ message: 'Le nombre d\'heures doit être un entier positif' })
  heures?: number;
}
