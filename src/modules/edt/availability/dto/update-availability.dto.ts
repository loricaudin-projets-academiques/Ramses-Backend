export class UpdateAvailabilityDto {
    id?: number;
    subject?: string;
    day?: string;
    startTime?: Date;
    endTime?: Date;
    room?: string;
    roomType?: string;         // Enum RoomType
    availabilityLevel?: string; // Enum AvailabilityLevel
}
  