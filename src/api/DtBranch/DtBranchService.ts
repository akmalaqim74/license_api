
import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtBranchDto } from "./DtBranchModel";
import { Branch_Repository } from "./DtBranchRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtBranchService {
    async findById(id: string): Promise<ServiceResponse<DtBranchDto | null>> {
        try {
            const branch = await Branch_Repository.findById(id);
            return ServiceResponse.success(
                "Business product found",
                branch,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding business product",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Branch_Service = new DtBranchService();