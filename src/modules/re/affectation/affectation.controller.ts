import { BadRequestException, Body, Controller, Delete, Get, HttpException, Param, Post, Put, Patch } from '@nestjs/common';
import { AffectationService } from './affectation.service';
import { UserService } from 'src/modules/user/user.service';
import { CreateAffectationDto } from './dot/create-affectation.dto';
import { Role } from '@prisma/client';

@Controller('affectation')
export class AffectationController {
  constructor(
    private readonly affectationService: AffectationService,
    private readonly userService: UserService,
  ) {}

  // Créer une nouvelle affectation
  @Post()
  async create(@Body() body: CreateAffectationDto) {
    const enseignant = await this.userService.getUserById(body.enseignantId);
    if (enseignant.role != Role.PROFESSEUR) {
        throw new BadRequestException(`Le user est un ${enseignant.role} et non un professeur`);
    }
    return this.affectationService.create(body);
  }

  // Récupérer une affectation par ID
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const convertedId = Number(id);
    return this.affectationService.findOne(convertedId);
  }

  // Récupérer toutes les affectations
  @Get()
  async findAll() {
    return this.affectationService.findAll();
  }

  // Mettre à jour une affectation
  @Put(':id')
  async update(@Param('id') id: number, @Body() body: { heures: number }) {
    return this.affectationService.update(id, body);
  }

  // Supprimer une affectation
  @Delete(':id')
  async remove(@Param('id') id: number) {
    return this.affectationService.remove(id);
  }

  @Get('valide/enseignant/:enseignantId')
  
  getValidAffectationsByEnseignant(@Param('enseignantId') enseignantId: number) {
    const convertedId = Number(enseignantId);
    return this.affectationService.getValidAffectationsByEnseignant(convertedId);
  }

  // Mettre à jour le champ "valide" d'une affectation (Patch ou Put)
  @Patch(':id/valide')
  updateValide(
    @Param('id') id: number,
    @Body() body: { valide: boolean },
  ) {
    const convertedId = Number(id);
    return this.affectationService.updateAffectationValide(convertedId, body.valide);
  }

}
