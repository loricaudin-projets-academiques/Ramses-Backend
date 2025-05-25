import { AvailabilityLevel } from "@prisma/client";

export class EnumService {
    //#region AvailabilityLevel
    getAvailabilityStatus(): AvailabilityLevel[] {
        try {
            return Object.values(AvailabilityLevel)
        }
        catch (error) {
            return []
        }
    }
    isValidAvailabilityStatus(stat: string): boolean {
        try {
            return this.getAvailabilityStatus().includes(stat as AvailabilityLevel);
        } catch (error) {
            return false;
        }
    }
    //#endregion
}

export default new EnumService();