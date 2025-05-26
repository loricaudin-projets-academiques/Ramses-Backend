import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Company, ContactEmployee, StatusCompany, User } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCompanyDto } from './company.dto';
import { CreateContactsDto, DeleteContactsDto } from './contact.dto';
import * as fs from 'fs';
import { Parser } from 'json2csv';
import { projectPath } from '../../../utils/path';

@Injectable()
export class CompanyService {
    constructor(private prisma: PrismaService) {}

    async createCompany(data: CreateCompanyDto): Promise<Company> {
        return this.prisma.company.create({
            data: {
                address: data.address,
                naf_code: data.naf_code,
                name: data.name,
                validated: data.validated,
                blacklisted: data.blacklisted,
            },
        });
    }

    async getAllCompanies(): Promise<Company[]> {
        return this.prisma.company.findMany({
            orderBy: {
                created_date: 'desc',
            },
            include: {
                job_offers: true,
                contact_employes: true,
            },
        });
    }

    async getCompanyById(id: string): Promise<Company> {
        const company = await this.prisma.company.findUnique({
            where: { id_company: id },
            include: {
                job_offers: true,
                contact_employes: true,
            },
        });

        if (!company) {
            throw new NotFoundException(
                `L'entreprise avec l'ID ${id} n'existe pas.`,
            );
        }

        return company;
    }

    async createContacts(
        companyId: string,
        contactsDto: CreateContactsDto,
    ): Promise<ContactEmployee[]> {
        // Vérifier si l'entreprise existe
        const company = await this.prisma.company.findUnique({
            where: { id_company: companyId },
        });

        if (!company) {
            throw new NotFoundException(
                `L'entreprise avec l'ID ${companyId} n'existe pas.`,
            );
        }

        if (!contactsDto.contacts || contactsDto.contacts.length === 0) {
            throw new BadRequestException('Aucun contact fourni pour création');
        }

        // Créer tous les contacts en une transaction
        const createdContacts = await this.prisma.$transaction(
            contactsDto.contacts.map((contactData) =>
                this.prisma.contactEmployee.create({
                    data: {
                        ...contactData,
                        company_id: companyId, // Assurer que le company_id est correct
                    },
                }),
            ),
        );

        return createdContacts;
    }

    async deleteContacts(
        companyId: string,
        deleteContactsDto: DeleteContactsDto,
    ): Promise<{ count: number }> {
        // Vérifier si l'entreprise existe
        const company = await this.prisma.company.findUnique({
            where: { id_company: companyId },
        });

        if (!company) {
            throw new NotFoundException(
                `L'entreprise avec l'ID ${companyId} n'existe pas.`,
            );
        }

        if (
            !deleteContactsDto.contact_ids ||
            deleteContactsDto.contact_ids.length === 0
        ) {
            throw new BadRequestException(
                'Aucun ID de contact fourni pour suppression',
            );
        }

        // Vérifier si tous les contacts appartiennent à cette entreprise
        const contactsToDelete = await this.prisma.contactEmployee.findMany({
            where: {
                contact_id: { in: deleteContactsDto.contact_ids },
            },
        });

        if (
            contactsToDelete.some((contact) => contact.company_id !== companyId)
        ) {
            throw new BadRequestException(
                "Certains contacts n'appartiennent pas à cette entreprise",
            );
        }

        // Supprimer les contacts
        const result = await this.prisma.contactEmployee.deleteMany({
            where: {
                contact_id: { in: deleteContactsDto.contact_ids },
                company_id: companyId,
            },
        });

        return { count: result.count };
    }

    async getTutors(companyId: string): Promise<ContactEmployee[]> {
        const company = await this.prisma.company.findUnique({
            where: {
                id_company: companyId,
            },
        });

        if (!company) {
            throw new NotFoundException(
                `L'entreprise avec l'ID ${companyId} n'existe pas.`,
            );
        }

        const offers = await this.prisma.job.findMany({
            where: {
                company_id: companyId,
            },
            include: {
                tutor: true,
            },
        });

        const tutors = offers.map((offer) => offer.tutor);
        return tutors;
    }

    async setCompanyBlacklisted(
        companyId: string,
        blacklisted: boolean,
    ): Promise<boolean> {
        const result = this.prisma.company.update({
            where: { id_company: companyId },
            data: { blacklisted },
        });

        return result ? true : false;
    }

    async setContactEmployeeStatus(
        contactId: string,
        status: StatusCompany,
    ): Promise<boolean> {
        const result = this.prisma.contactEmployee.update({
            where: { contact_id: contactId },
            data: { status: status },
        });

        return result ? true : false;
    }

    async getCompanyContactsCSV(companyId: string): Promise<string> {
        const company = await this.prisma.company.findUnique({
            where: {
                id_company: companyId,
            },
            include: {
                contact_employes: true,
            },
        });
        const fields = [
            'contact_id',
            'name',
            'email',
            'phone',
            'archived',
            'status',
            'company_id',
        ];
        const opts = { fields, delimiter: ';' };
        const parser = new Parser(opts);
        try {
            const csv = parser.parse(company.contact_employes);
            const csvPath = projectPath('tmp', 'contacts.csv');
            const dirPath = projectPath('tmp');
            if (!fs.existsSync(dirPath)) {
                fs.mkdirSync(dirPath, { recursive: true });
            }
            fs.writeFileSync(csvPath, csv);
            return csvPath;
        } catch (err) {
            console.error('❌ Erreur lors de la génération du CSV:', err);
        }
    }

    async getContactsCSV(): Promise<string> {
        const company = await this.prisma.company.findMany({
            include: {
                contact_employes: true,
            },
        });
        const fields = [
            'contact_id',
            'name',
            'email',
            'phone',
            'archived',
            'status',
            'company_id',
        ];
        const opts = { fields, delimiter: ';' };
        const parser = new Parser(opts);
        try {
            const csv = parser.parse(
                company.map((c) => c.contact_employes).flat(),
            );
            const csvPath = projectPath('tmp', 'contacts.csv');
            const dirPath = projectPath('tmp');
            if (!fs.existsSync(dirPath)) {
                fs.mkdirSync(dirPath, { recursive: true });
            }
            fs.writeFileSync(csvPath, csv);
            return csvPath;
        } catch (err) {
            console.error('❌ Erreur lors de la génération du CSV:', err);
        }
    }
}
