import { TypeData } from '@prisma/client';

export interface MessageNotifModel {
    id: number;
    data: TypeData;
    cancelData: TypeData;
    messageToUserRefused: string;
    messageToUserAccepted: string;
    messageToAdminRefused: string;
    messageToAdminAccepted: string;
    messageToUserLogCancel: string;
    messageToUserLog: string;
}
