import { Injectable, NotFoundException } from '@nestjs/common';
import { Company } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCompanyDto } from './company.dto';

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
      }
    });
  }

  async getAllCompanies(): Promise<Company[]> {
    return this.prisma.company.findMany({
      orderBy: {
        created_date: 'desc',
      },
    });
  }
  
  async getCompanyById(id: string): Promise<Company> {
    const company = await this.prisma.company.findUnique({
      where: { id_company: id },
      include: {
        job_offers: true,
        contact_employes: true
      }
    });
    
    if (!company) {
      throw new NotFoundException(`L'entreprise avec l'ID ${id} n'existe pas.`);
    }
    
    return company;
  }
}