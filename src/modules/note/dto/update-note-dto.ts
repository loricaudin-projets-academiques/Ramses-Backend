export class UpdateNoteDTO {
    readonly assignedTeacherId: number;
    readonly groupId: number;
    readonly isDeposited: boolean;
    readonly subject: string;
    readonly testDateTime: Date;
    readonly depositDateTime: Date;
    readonly linkTomuss?: string;
    readonly description?: string;
}