/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ConsentAvailable } from './dto/consent-available.model';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';
import { CreateRgpdLogModel } from '../rgpd-log/dto/createRgpdLog.model';
import { ConsentLog } from '@prisma/client';

@Injectable()
export class ConsentService {
    consentAvailableList: ConsentAvailable[] = [
        {
            purposeId: 1,
            purpose: 'Prise des connaissances des règles générale du RGPD',
            value: false,
            prefix: 'la',
        },
        {
            purposeId: 2,
            purpose:
                'Prise des connaissances concernant les avertissements éventuelles',
            value: false,
            prefix: 'la',
        },
        {
            purposeId: 3,
            purpose: 'Collecte Initiale des données',
            value: false,
            prefix: 'la',
        },
        {
            purposeId: 4,
            purpose: 'Communication et notifications',
            value: false,
            prefix: 'la',
        },
        {
            purposeId: 5,
            purpose: 'Analyse et Statistiques',
            value: false,
            prefix: "l'",
        },
        {
            purposeId: 6,
            purpose: 'Publicité ou Partenariats',
            value: false,
            prefix: 'la',
        },
        {
            purposeId: 7,
            purpose: 'Stockage à long terme',
            value: false,
            prefix: 'le',
        },
        {
            purposeId: 8,
            purpose: 'Données sensibles',
            value: false,
            prefix: 'les',
        },
        {
            purposeId: 9,
            purpose: 'Géolocalisation',
            value: false,
            prefix: 'la',
        },
        {
            purposeId: 10,
            purpose: 'Partage des données avec des enseignant ou tiers',
            value: false,
            prefix: 'le',
        },
        {
            purposeId: 11,
            purpose: 'Profils utilisateurs et IA',
            value: false,
            prefix: 'les',
        },
    ];

    private typeRgpdLog: number = 1;
    private actionNameRgpdLog: string = 'Consentement';

    constructor(
        private readonly prisma: PrismaService,
        private rgpdLogService: RgpdLogService,
    ) {}

    async createConsent(
        data: ConsentAvailable,
        userId: string,
    ): Promise<ConsentLog> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new Error(`User with ID ${userId} not found`);
        }

        const existingConsent = await this.prisma.consentLog.findMany({
            where: {
                userId: userId,
                purposeId: data.purposeId,
            },
        });

        if (existingConsent.length === 0) {
            return await this.prisma.consentLog.create({
                data: {
                    userId: userId,
                    consented: data.value,
                    purpose: data.purpose.toString(),
                    purposeId: data.purposeId,
                },
            });
        }
    }

    async getConsentByUserIdAndByPurpose(
        userId: string,
        typeConsent: number,
    ): Promise<ConsentLog> {
        await this.createAllConsent(userId);
        return this.prisma.consentLog.findFirst({
            where: {
                AND: [{ userId: userId }, { purposeId: typeConsent }],
            },
        });
    }

    public async createAllConsent(userId: string): Promise<ConsentLog[]> {
        let consentList: ConsentLog[] = [];
        for (const consentAvailable of this.consentAvailableList) {
            const consent: ConsentLog = await this.createConsent(
                consentAvailable,
                userId,
            );
            consentList.push(consent);
        }
        return consentList;
    }

    async getAllConsentByUser(userId: string) {
        await this.createAllConsent(userId);
        return this.prisma.consentLog.findMany({ where: { userId } });
    }

    async updateConsentLog(
        consentId: number,
        consented: boolean,
        userId: string,
        purposeId: number,
    ): Promise<void> {
        try {
            const updatedConsent = await this.prisma.consentLog.updateMany({
                where: {
                    id: consentId,
                },
                data: {
                    consented: consented,
                    createdAt: new Date(),
                },
            });

            await this.createRgpLog(userId, purposeId, consented);

            console.log('Consent updated successfully:', updatedConsent);
        } catch (error) {
            console.error('Error updating consent log:', error);
        }
    }

    async createRgpLog(userId: string, purposeId: number, consented: boolean) {
        const consent = this.consentAvailableList.find(
            (consent) => consent.purposeId === purposeId,
        );
        let detail = `Consentement sur ${consent.prefix} ${consent.purpose}`;
        if (consented) {
            detail = `${detail} accepté`;
        } else {
            detail = `${detail} refusé`;
        }

        const newRgpLog: CreateRgpdLogModel = {
            userId: userId,
            action: this.actionNameRgpdLog,
            typeAction: this.typeRgpdLog,
            details: detail,
            state: false,
        };
        await this.rgpdLogService.createRgpdLog(newRgpLog);
    }

    async updateConsentByPurposeId(
        userId: string,
        purposeId: number,
        consented: number,
    ): Promise<any> {
        const consent: ConsentLog = await this.getConsentByUserIdAndByPurpose(
            userId,
            purposeId,
        );
        let value!: boolean;
        if (consented === 0) {
            value = true;
        } else {
            value = false;
        }
        return await this.updateConsentLog(
            consent.id,
            value,
            userId,
            purposeId,
        );
    }
}
