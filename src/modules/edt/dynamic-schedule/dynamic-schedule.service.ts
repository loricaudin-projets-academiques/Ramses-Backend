import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class DynamicScheduleService {
    constructor() {}

    async getDynamicSchedulesFromCodes(resources: string) {
        try {
            const response = await axios.get(
                `https://adelb.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=${resources}&projectId=0&calType=ical&firstDate=2024-08-19&lastDate=2025-08-01`,
            );
            if (response.data) {
                return response.data;
            } else {
                return null;
            }
        } catch (error) {
            console.log(error);
            return false;
        }
    }
}
