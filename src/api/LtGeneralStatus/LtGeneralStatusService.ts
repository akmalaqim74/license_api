import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { LtGeneralStatusDto } from "./LtGeneralStatusModel";
import { GeneralStatus_Repository } from "./LtGeneralStatusRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class LtGeneralStatusService {
    async findById(id: string): Promise<ServiceResponse<LtGeneralStatusDto | null>> {
        try {
            const generalStatus = await GeneralStatus_Repository.findById(id);
            return ServiceResponse.success(
                "General status found",
                generalStatus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding general status",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const GeneralStatus_Service = new LtGeneralStatusService();