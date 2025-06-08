import { IsInt, IsOptional, Min } from 'class-validator';

export class UpdatePlanificationDto {
    @IsOptional()
    @IsInt()
    @Min(0)
    nbHeuresCM?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    nbHeuresTD?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    nbHeuresTP?: number;
}
