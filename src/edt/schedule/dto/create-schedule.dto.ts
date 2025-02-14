export class CreateScheduleDto {
    courseName: string;
    startTime: Date;
    endTime: Date;
    roomId: number;
    teacherId: number;
    groupId: number; // Ensure this matches the Prisma schema type
    courseId: number;
    codeSchedule: string;
}