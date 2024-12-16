import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateConsentDto } from './dto/create-consent.dto';
import { UpdateConsentDto } from './dto/update-consent.dto';

@Injectable()
export class ConsentLogService {
  constructor(private prisma: PrismaService) {}

  // Créer un consentement
  async createConsent(data: CreateConsentDto) {
    return this.prisma.consentLog.create({ data });
  }

  // Récupérer tous les consentements
  async getAllConsents() {
    return this.prisma.consentLog.findMany();
  }

  // Récupérer les consentements d'un utilisateur
  async getConsentsByUser(userId: number) {
    return this.prisma.consentLog.findMany({ where: { userId } });
  }

  // Mettre à jour un consentement
  async updateConsent(id: number, data: UpdateConsentDto) {
    const consent = await this.prisma.consentLog.findUnique({ where: { id } });
    if (!consent) throw new NotFoundException('Consent log not found');

    return this.prisma.consentLog.update({
      where: { id },
      data,
    });
  }
}
