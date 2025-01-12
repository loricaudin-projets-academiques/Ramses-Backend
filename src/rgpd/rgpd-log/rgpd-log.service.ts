import { Injectable } from '@nestjs/common';
import { CreateRgpdLogModel } from './dto/createRgpdLog.model';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RgpdLogService {

    constructor(private readonly prisma: PrismaService) { }

    async createRgpdLog(createRgpdLogModel: CreateRgpdLogModel) {
        const { userId, action, typeAction, details } = createRgpdLogModel;
        try {
            const rgpdLog = await this.prisma.rgpdLog.create({
                data: {
                    userId,
                    action,
                    typeAction,
                    details,
                },
            });
            return rgpdLog;
        } catch (error) {
            throw new Error('Erreur lors de la création du RGPD log: ' + error.message);
        }
    }

    async findByUserId(userId: number) {
        return this.prisma.rgpdLog.findMany({
            where: {
                userId: userId,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

}   
