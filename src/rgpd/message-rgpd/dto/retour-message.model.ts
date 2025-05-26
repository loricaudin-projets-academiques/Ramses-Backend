import { MessageRgpd } from '@prisma/client';

export interface RetourMessageModel {
    state: boolean;
    message: string;
    value: MessageRgpd | undefined | MessageRgpd[];
}
