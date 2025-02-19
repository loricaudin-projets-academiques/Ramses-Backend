export class CreateNoteDto {
    assignedTeacherId: number;
    groupId: number;
    isDeposited?:boolean
    subjectId: number;
    testDateTime: Date;
    depositDateTime: Date;
    linkTomuss?: string;
    readonly description?: string;
}


