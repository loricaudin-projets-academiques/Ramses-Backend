export class CreateExtensionRequestDto {
    teacherId: string;
    groupId: number;
    requestedDeadline: Date;
    comment: string;
    currentDeadline: Date;
}