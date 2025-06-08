import { IsDateString, IsInt, IsNotEmpty } from 'class-validator';

export class CreateYearDto {
    @IsDateString()
    @IsNotEmpty()
    startYear: string;

    @IsDateString()
    @IsNotEmpty()
    endYear: string;
}
