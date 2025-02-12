import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class CreateAffectationDto {
  @IsNotEmpty()
  @IsInt()
  ressourceId: number;

  @IsNotEmpty()
  @IsInt()
  enseignantId: number;

  @IsInt()
  @Min(0)
  heuresCM: number;

  @IsInt()
  @Min(0)
  heuresTD: number;

  @IsInt()
  @Min(0)
  heuresTP: number;
}