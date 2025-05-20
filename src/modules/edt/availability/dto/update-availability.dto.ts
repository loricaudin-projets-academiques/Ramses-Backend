export class UpdateAvailabilityDto {
    id?: number;
    subject: string = "";
    day: string = "";
    startTime: Date;
    endTime: Date;
    room: string = ""
    roomType: string = "CLASSROOM";   // Enum RoomType
    availabilityLevel?; // Enum AvailabilityLevel
}
  