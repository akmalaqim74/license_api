import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtMenuDto } from "./DtMenuModel";
import { Menu_Repository } from "./DtMenuRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtMenuService {
    async findById(id: string): Promise<ServiceResponse<DtMenuDto | null>> {
        try {
            const menu = await Menu_Repository.findById(id);
            return ServiceResponse.success(
                "Menu found",
                menu,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding menu",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Menu_Service = new DtMenuService();