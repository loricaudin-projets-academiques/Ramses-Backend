export class CreateNoteDto {
    assignedTeacherId: number;
    groupId: number;
    isDeposited?:boolean
    readonly subject: string;
    testDateTime: Date;
    depositDateTime: Date;
    linkTomuss?: string;
    readonly description?: string;
}


