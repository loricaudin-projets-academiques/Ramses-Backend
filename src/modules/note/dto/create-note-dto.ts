export class CreateNoteDto {
    assignedTeacherId: string;
    groupId: number;
    isDeposited?: boolean;
    subjectId: number;
    testDateTime: Date;
    depositDateTime: Date;
    linkTomuss?: string;
    readonly description?: string;
}
