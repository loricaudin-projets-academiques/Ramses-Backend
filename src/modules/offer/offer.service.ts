import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Offer } from '@prisma/client';
import { OfferContractType } from '@prisma/client';
import { UpdateOfferDto } from './dto/update-offer.dto';
import { CreateOfferDto } from './dto/create-offer.dto';

@Injectable()
export class OfferService {

  constructor(private prisma: PrismaService) { }



  async getAllOffers(): Promise<Offer[]> {
    return this.prisma.offer.findMany();
  }



  async getAllOffersByType(contractType: OfferContractType): Promise<Offer[]> {
    return this.prisma.offer.findMany({
      where: { contractType },
    });
  }



  async getOfferById(id: number): Promise<Offer> {
    const offer = await this.prisma.offer.findUnique({
      where: { id },
    });

    if (!offer) {
      throw new NotFoundException(`L'offre avec l'ID ${id} n'existe pas !`);
    }

    return offer;
  }



  async updateOffer(id: number, offerData: UpdateOfferDto): Promise<Offer> {
    const offer = await this.prisma.offer.findUnique({ where: { id } });

    if (!offer) {
      throw new NotFoundException(`L'offre avec l'ID ${id} n'existe pas !`);
    }

    return this.prisma.offer.update({
      where: { id },
      data: offerData,
    });
  }


  async deleteOffer(id: number): Promise<Offer> {
    const offer = await this.prisma.offer.findUnique({ where: { id } });

    if (!offer) {
      throw new NotFoundException(`L'offre avec l'ID ${id} n'existe pas !`);
    }

    return this.prisma.offer.delete({ where: { id } });
  }



  async createOffer(offerData: CreateOfferDto): Promise<Offer> {
    return this.prisma.offer.create({
      data: offerData,
    });
  }

}
