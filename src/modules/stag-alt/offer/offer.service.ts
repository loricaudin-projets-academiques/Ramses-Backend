import {
    Injectable,
    NotFoundException,
    Session,
    UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../../user/user.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { Offer, OfferContractType, Prisma } from '@prisma/client';
import { UpdateOfferDto } from './dto/update-offer.dto';
import { CreateOfferDto } from './dto/create-offer.dto';

@Injectable()
export class OfferService {
    constructor(
        private prisma: PrismaService,
        private userService: UserService,
    ) {}

    async getAllOffers(): Promise<Offer[]> {
        return this.prisma.offer.findMany({
            orderBy: {
                createdAt: 'asc',
            },
        });
    }

    async getAllOffersByType(
        contractType: OfferContractType,
    ): Promise<Offer[]> {
        return this.prisma.offer.findMany({
            where: { contractType },
        });
    }

    async getOffersByStudent(
        @Session() session: Record<string, any>,
    ): Promise<Offer[]> {
        const user = await this.userService.getUserWithSession(session);
        if (!user) {
            throw new UnauthorizedException('Utilisateur non autorisé');
        }
        return await this.prisma.offer.findMany({
            where: { studentId: user.id },
        });
    }

    async getOfferById(id: number): Promise<Offer> {
        const offer = await this.prisma.offer.findUnique({
            where: { id: id },
        });
        return offer;
    }

    async updateOffer(id: number, offerData: UpdateOfferDto): Promise<Offer> {
        const offer = await this.prisma.offer.findUnique({ where: { id } });

        if (!offer) {
            throw new NotFoundException(
                `L'offre avec l'ID ${id} n'existe pas !`,
            );
        }

        // Conversion des données en format Prisma
        const prismaData: Prisma.OfferUpdateInput = {
            title: offerData.title,
            description: offerData.description,
            location: offerData.location,
            contractType: offerData.contractType,
            startDate: offerData.startDate,
            duration: offerData.duration,
            status: offerData.status,
            // Relations
            ...(offerData.tutorId && {
                tutor: { connect: { id: offerData.tutorId } },
            }),
            ...(offerData.studentId && {
                student: { connect: { id: offerData.studentId } },
            }),
            ...(offerData.company && {
                company: { connect: { id_company: offerData.company } },
            }),
        };

        return this.prisma.offer.update({
            where: { id },
            data: prismaData,
        });
    }

    async deleteOffer(id: number): Promise<Offer> {
        const offer = await this.prisma.offer.findUnique({ where: { id } });

        if (!offer) {
            throw new NotFoundException(
                `L'offre avec l'ID ${id} n'existe pas !`,
            );
        }

        return this.prisma.offer.delete({ where: { id } });
    }

    async createOffer(offerData: CreateOfferDto): Promise<Offer> {
        // Conversion des données en format Prisma
        const prismaData: Prisma.OfferCreateInput = {
            title: offerData.title,
            description: offerData.description,
            location: offerData.location,
            contractType: offerData.contractType,
            startDate: offerData.startDate,
            duration: offerData.duration,
            status: offerData.status || undefined,
            // Relations
            ...(offerData.tutorId && {
                tutor: { connect: { id: offerData.tutorId } },
            }),
            ...(offerData.studentId && {
                student: { connect: { id: offerData.studentId } },
            }),
            ...(offerData.company && {
                company: { connect: { id_company: offerData.company } },
            }),
        };

        return this.prisma.offer.create({
            data: prismaData,
        });
    }

    getOffersByCompanyId(id: string): Promise<Offer[]> {
        return this.prisma.offer.findMany({
            where: {
                company: {
                    id_company: id,
                },
            },
        });
    }
}
