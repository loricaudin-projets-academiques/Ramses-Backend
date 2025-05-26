import { AvailabilityLevel } from "@prisma/client";

export class Availability {
    // userId: number;          // ID du professeur
    // subject: string;         // Matière enseignée
    day: string;             // Jour de disponibilité
    startTime: Date;         // Heure de début
    endTime: Date;           // Heure de fin
    // room: string;            // Salle
    // roomType: string;        // Enum RoomType
    availabilityLevel: AvailabilityLevel; // Enum AvailabilityLevel
}

export class CreateAvailability{
    userId: string;
    availability: Availability[];
}
  