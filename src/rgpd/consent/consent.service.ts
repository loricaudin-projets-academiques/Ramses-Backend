import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConsentAvailable } from './dto/consent-available.model';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';
import { CreateRgpdLogModel } from '../rgpd-log/dto/createRgpdLog.model';

@Injectable()
export class ConsentService {

    consentAvailableList: ConsentAvailable[] = [
        {
            purposeId: 1,
            purpose: 'Prise des connaissances des règles générale du RGPD',
            value: false,
            prefix: 'la'
        },
        {
            purposeId: 2,
            purpose: 'Collecte Initiale des données',
            value: false,
            prefix: 'la'
        },
        {
            purposeId: 3,
            purpose: 'Communication et notifications',
            value: false,
            prefix: 'la'
        },
        {
            purposeId: 4,
            purpose: 'Analyse et Statistiques',
            value: false,
            prefix: "l'"
        },
        {
            purposeId: 5,
            purpose: 'Publicité ou Partenariats',
            value: false,
            prefix: "la"
        },
        {
            purposeId: 6,
            purpose: 'Stockage à long terme',
            value: false,
            prefix: "le"
        },
        {
            purposeId: 7,
            purpose: 'Données sensibles',
            value: false,
            prefix: "les"
        },
        {
            purposeId: 8,
            purpose: 'Géolocalisation',
            value: false,
            prefix: "la"
        },
        {
            purposeId: 9,
            purpose: 'Partage des données avec des enseignant ou tiers',
            value: false,
            prefix: "le"
        },
        {
            purposeId: 10,
            purpose: 'Profils utilisateurs et IA',
            value: false,
            prefix: "les"
        }
    ]

    private typeRgpdLog: number = 1;
    private actionNameRgpdLog: string = 'Consentement';

    constructor(private readonly prisma: PrismaService,
        private rgpdLogService: RgpdLogService
    ) { }

    async createConsent(data: ConsentAvailable, userId: number) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new Error(`User with ID ${userId} not found`);
        }

        const existingConsent = await this.prisma.consentLog.findFirst({
            where: {
                userId,
                purposeId: data.purposeId,
            },
        });

        if (!existingConsent) {
            await this.prisma.consentLog.create({
                data: {
                    userId: userId,
                    consented: data.value,
                    purpose: data.purpose.toString(),
                    purposeId: data.purposeId,
                },
            });
        }
    }

    async getAllConsentByUser(userId: number) {
        for (const consentAvailable of this.consentAvailableList) {
            await this.createConsent(consentAvailable, userId);
        }
        return this.prisma.consentLog.findMany({ where: { userId } });
    }

    async updateConsentLog(consentId: number, consented: boolean, userId: number, purposeId: number): Promise<void> {
        try {
            const updatedConsent = await this.prisma.consentLog.updateMany({
                where: {
                    id: consentId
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

    async createRgpLog(userId: number, purposeId: number, consented: boolean) {
        const consent = this.consentAvailableList.find(consent => consent.purposeId === purposeId);
        let detail = `Consentement sur ${consent.prefix} ${consent.purpose}`;
        if (consented) {
            detail = `${detail} accepté`;
        } else {
            detail = `${detail} accepté`;
        }

        const newRgpLog: CreateRgpdLogModel = {
            userId: userId,
            action: this.actionNameRgpdLog,
            typeAction: this.typeRgpdLog,
            details: detail,
            state: false
        }
        await this.rgpdLogService.createRgpdLog(newRgpLog);
    }
}
