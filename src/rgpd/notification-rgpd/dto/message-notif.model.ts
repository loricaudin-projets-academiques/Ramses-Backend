import { TypeData } from '@prisma/client';

export interface MessageNotifModel {
    id: number,
    data: TypeData,
    messageToUserRefused: string,
    messageToUserAccepted: string,
    messageToAdminRefused: string,
    messageToAdminAccepted: string
}