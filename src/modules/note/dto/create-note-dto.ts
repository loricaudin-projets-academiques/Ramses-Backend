export class CreateNoteDto {
    readonly assignedTeacherId: number;
    readonly groupId: number;
    readonly subject: string;
    readonly testDateTime: Date;
    readonly depositDateTime: Date;
    readonly linkTomuss?: string;
    readonly description?: string;
}


