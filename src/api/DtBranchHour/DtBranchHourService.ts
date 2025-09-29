import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtBranchHourDto } from "./DtBranchHourModel";
import { BranchHour_Repository } from "./DtBranchHourRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtBranchHourService {
    async findById(id: string): Promise<ServiceResponse<DtBranchHourDto | null>> {
        try {
            const branchHour = await BranchHour_Repository.findById(id);
            return ServiceResponse.success(
                "Branch hour found",
                branchHour,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding branch hour",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const BranchHour_Service = new DtBranchHourService();