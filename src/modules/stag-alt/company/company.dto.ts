import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateCompanyDto {
    @IsString()
    name: string;

    @IsString()
    naf_code: string;

    @IsString()
    address: string;

    @IsBoolean()
    @IsOptional()
    blacklisted?: boolean = false;

    @IsBoolean()
    @IsOptional()
    validated?: boolean = false;
}
