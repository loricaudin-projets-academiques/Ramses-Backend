import { IsString, IsEnum, IsInt, IsOptional, IsDate } from 'class-validator';
import { OfferContractType, OfferStatus } from '@prisma/client';

export class CreateOfferDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsString()
    company: string;

    @IsString()
    location: string;

    @IsEnum(OfferContractType)
    contractType: OfferContractType;

    @IsDate()
    startDate: Date;

    @IsInt()
    duration: number; // Nombre de semaines

    @IsOptional()
    @IsEnum(OfferStatus)
    status?: OfferStatus = OfferStatus.OPEN; // Valeur par défaut

    @IsOptional()
    @IsString()
    tutorId?: string;

    @IsString()
    @IsOptional()
    studentId?: string;
}
