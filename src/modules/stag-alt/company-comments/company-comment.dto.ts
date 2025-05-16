import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateCompanyCommentDto {
    @IsString()
    @IsNotEmpty()
    content: string;

    @IsString()
    @IsUUID()
    @IsNotEmpty()
    company_id: string;
}

export class UpdateCompanyCommentDto {
    @IsString()
    @IsNotEmpty()
    content: string;
}
