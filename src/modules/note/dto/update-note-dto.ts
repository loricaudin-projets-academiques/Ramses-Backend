export class UpdateNoteDTO {
    readonly assignedTeacherId: string;
    readonly groupId: number;
    readonly isDeposited: boolean;
    readonly subjectId: number;
    readonly testDateTime: Date;
    readonly depositDateTime: Date;
    readonly linkTomuss?: string;
    readonly description?: string;
}
