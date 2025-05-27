import { Injectable } from '@nestjs/common';
import { CreateRgpdLogModel } from './dto/createRgpdLog.model';
import { PrismaService } from '../../prisma/prisma.service';
import { RgpdLog } from '@prisma/client';

@Injectable()
export class RgpdLogService {
    constructor(private readonly prisma: PrismaService) {}

    public async createRgpdLog(
        createRgpdLogModel: CreateRgpdLogModel,
    ): Promise<RgpdLog> {
        const { userId, action, typeAction, details, state } =
            createRgpdLogModel;
        try {
            const rgpdLog = await this.prisma.rgpdLog.create({
                data: {
                    userId,
                    action,
                    typeAction,
                    details,
                    state,
                },
            });
            return rgpdLog;
        } catch (error) {
            throw new Error(
                'Erreur lors de la création du RGPD log: ' + error.message,
            );
        }
    }

    public async findAllLogByUserId(userId: string): Promise<RgpdLog[]> {
        return this.prisma.rgpdLog.findMany({
            where: {
                userId: userId,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    public async modifyStateRgpdLog(
        idRgpdLog: number,
        value: boolean,
    ): Promise<RgpdLog> {
        return this.prisma.rgpdLog.update({
            where: {
                id: idRgpdLog,
            },
            data: {
                state: value,
            },
        });
    }

    public async findRgpdLogWhereStateIsTrue(
        userId: string,
    ): Promise<RgpdLog[]> {
        return this.prisma.rgpdLog.findMany({
            where: {
                userId: userId,
                state: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    public async getRgpdLogById(idRgpdLog): Promise<RgpdLog> {
        return this.prisma.rgpdLog.findUnique({
            where: {
                id: idRgpdLog,
            },
        });
    }
}
