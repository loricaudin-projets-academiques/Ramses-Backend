import { IsString, IsOptional, IsArray, IsNotEmpty } from 'class-validator';

export class CreateEmailTemplateDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    subject?: string;

    @IsString()
    @IsNotEmpty()
    text: string;

    @IsString()
    @IsOptional()
    html?: string;

    @IsArray()
    @IsNotEmpty()
    variables: string[];

    @IsString()
    @IsOptional()
    delimiter?: string = '§§';
}

export class UpdateEmailTemplateDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    subject?: string;

    @IsString()
    @IsOptional()
    text?: string;

    @IsString()
    @IsOptional()
    html?: string;

    @IsArray()
    @IsOptional()
    variables?: string[];

    @IsString()
    @IsOptional()
    delimiter?: string;
}
