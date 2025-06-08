import { IsInt, IsOptional, Min } from 'class-validator';

export class UpdateAffectationDto {
    @IsOptional()
    @IsInt()
    @Min(0)
    heuresCM?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    heuresTD?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    heuresTP?: number;
}
