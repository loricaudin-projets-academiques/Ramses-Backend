import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRgpdLogDto } from './dto/create-rgpd-log.dto';

@Injectable()
export class RgpdLogService {
  constructor(private prisma: PrismaService) {}

  // Créer un log d'action RGPD
  async createRgpdLog(data: CreateRgpdLogDto) {
    return this.prisma.rgpdLog.create({ data });
  }

  // Récupérer tous les logs RGPD
  async getAllRgpdLogs() {
    return this.prisma.rgpdLog.findMany();
  }

  // Récupérer les logs RGPD d'un utilisateur
  async getRgpdLogsByUser(userId: number) {
    return this.prisma.rgpdLog.findMany({ where: { userId } });
  }
}
