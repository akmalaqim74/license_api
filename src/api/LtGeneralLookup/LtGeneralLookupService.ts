import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { LtGeneralLookupDto } from "./LtGeneralLookupModel";
import { GeneralLookup_Repository } from "./LtGeneralLookupRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class LtGeneralLookupService {
    async findById(id: string): Promise<ServiceResponse<LtGeneralLookupDto | null>> {
        try {
            const generalLookup = await GeneralLookup_Repository.findById(id);
            return ServiceResponse.success(
                "General lookup found",
                generalLookup,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding general lookup",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const GeneralLookup_Service = new LtGeneralLookupService();