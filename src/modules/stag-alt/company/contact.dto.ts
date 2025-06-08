import {
    IsString,
    IsOptional,
    IsEnum,
    IsBoolean,
    IsArray,
} from 'class-validator';
import { StatusCompany } from '@prisma/client';

export class CreateContactDto {
    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    email?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsBoolean()
    @IsOptional()
    archived?: boolean = false;

    @IsEnum(StatusCompany)
    @IsOptional()
    status?: StatusCompany;

    @IsString()
    company_id: string;
}

export class CreateContactsDto {
    @IsArray()
    contacts: CreateContactDto[];
}

export class DeleteContactsDto {
    @IsArray()
    contact_ids: string[];
}
