import {
    Controller,
    Post,
    Body,
    Get,
    Param,
    UseGuards,
    Delete,
    Res,
} from '@nestjs/common';
import { Response } from 'express';
import { CompanyService } from './company.service';
import { AuthBlockGuard } from '../../../modules/common/guards/auth.block.guard';
import { CreateCompanyDto } from './company.dto';
import { CreateContactsDto, DeleteContactsDto } from './contact.dto';
import { StatusCompany } from '@prisma/client';

@Controller('companies')
@UseGuards(AuthBlockGuard)
export class CompanyController {
    constructor(private readonly companyService: CompanyService) {}

    @Post()
    async createCompany(@Body() companyData: CreateCompanyDto) {
        return this.companyService.createCompany(companyData);
    }

    @Get()
    async getAllCompanies() {
        return this.companyService.getAllCompanies();
    }

    @Get(':id')
    async getCompanyById(@Param('id') id: string) {
        return this.companyService.getCompanyById(id);
    }

    @Post(':id/contacts')
    async createCompanyContacts(
        @Param('id') companyId: string,
        @Body() contactsData: CreateContactsDto,
    ) {
        return this.companyService.createContacts(companyId, contactsData);
    }

    @Delete(':id/contacts')
    async deleteCompanyContacts(
        @Param('id') companyId: string,
        @Body() deleteContactsDto: DeleteContactsDto,
    ) {
        return this.companyService.deleteContacts(companyId, deleteContactsDto);
    }

    @Get(':id/tutors')
    async getTutors(@Param('id') companyId: string) {
        return this.companyService.getTutors(companyId);
    }

    @Post('/contact-employes/status')
    async getContactEmployesStatus(
        @Body('id') companyId: string,
        @Body('status') status: StatusCompany,
    ) {
        return this.companyService.setContactEmployeeStatus(companyId, status);
    }

    @Post('/blacklist')
    async blacklistCompany(
        @Body('id') companyId: string,
        @Body('blacklisted') blacklisted: boolean,
    ) {
        return this.companyService.setCompanyBlacklisted(
            companyId,
            blacklisted,
        );
    }

    @Get(':id/contacts/export')
    async exportCompanyContacts(
        @Param('id') companyId: string,
        @Res() res: Response,
    ) {
        const filePath =
            await this.companyService.getCompanyContactsCSV(companyId);
        res.setHeader(
            'Content-Disposition',
            'attachment; filename="contacts.csv"',
        );
        return res.download(filePath);
    }

    @Get('contacts/export')
    async exportAllCompanyContacts(@Res() res: Response) {
        const filePath = await this.companyService.getContactsCSV();
        res.setHeader(
            'Content-Disposition',
            'attachment; filename="contacts.csv"',
        );
        return res.download(filePath);
    }
}
