import { Controller, Post, Get, Param, Body, Put, Query } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { CreateAvailability } from './dto/availability';

@Controller('availability')
export class AvailabilityController {
    constructor(private readonly availabilityService: AvailabilityService) {}

    @Post()
    create(@Body() availability: CreateAvailability) {
        console.log(availability);
        return this.availabilityService.createAvailability(availability);
    }

    @Get()
    getAll(@Query('includeArchived') includeArchived?: string) {
        // Convertit la chaîne "true" ou "false" en un booléen
        const includeArchivedBool = includeArchived === 'true';
        return this.availabilityService.getAllAvailabilities(
            includeArchivedBool,
        );
    }

    @Get(':id')
    getOne(@Param('id') id: number) {
        return this.availabilityService.getAvailabilityById(+id);
    }

    /**
     * Retournes les availability d'un professeur
     * @param userId id du teacher
     * @returns all si pas de userID
     */
    @Get('teacher/:userId')
    getByTeacher(@Param('userId') userId?: string) {
        if (userId != '') {
            return this.availabilityService.getAvailabilityByTeacher(userId);
        } else {
            return this.availabilityService.getAllAvailabilities();
        }
    }

    @Put(':id')
    update(@Param('id') id: number, @Body() dto: UpdateAvailabilityDto) {
        return this.availabilityService.updateAvailability(+id, dto);
    }

    @Put(':id/archive')
    archive(@Param('id') id: number) {
        return this.availabilityService.archiveAvailability(+id);
    }

    /**
     * Créer ou modifie les availability d'un professeur
     * @param userId
     * @param dto
     * @returns
     */
    @Put('save/:userId')
    saveMany(
        @Param('userId') userId: string,
        @Body() dto: UpdateAvailabilityDto[],
    ) {
        return this.availabilityService.saveManyAvailability(userId, dto);
    }
}
