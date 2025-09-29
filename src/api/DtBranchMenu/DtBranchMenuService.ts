import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtBranchMenuDto } from "./DtBranchMenuModel";
import { BranchMenu_Repository } from "./DtBranchMenuRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtBranchMenuService {
    async findById(id: string): Promise<ServiceResponse<DtBranchMenuDto | null>> {
        try {
            const branchMenu = await BranchMenu_Repository.findById(id);
            return ServiceResponse.success(
                "Branch menu found",
                branchMenu,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding branch menu",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const BranchMenu_Service = new DtBranchMenuService();