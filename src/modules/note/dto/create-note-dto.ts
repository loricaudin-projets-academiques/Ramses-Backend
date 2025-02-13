export class CreateNoteDto {
    readonly assignedTeacherId: number;
    readonly groupId: number;
    isDeposited?:boolean
    readonly subject: string;
    readonly testDateTime: Date;
    readonly depositDateTime: Date;
    linkTomuss?: string;
    readonly description?: string;
}


