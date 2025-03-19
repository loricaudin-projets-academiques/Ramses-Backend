import { Controller, Post, Body, Get, Param, UseGuards } from '@nestjs/common';
import { CompanyService } from './company.service';
import { AuthBlockGuard } from 'src/modules/common/guards/auth.block.guard';
import { CreateCompanyDto } from './company.dto';

@Controller('companies')
@UseGuards(AuthBlockGuard)
export class CompanyController {
  constructor(private readonly companyService: CompanyService) { }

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
}