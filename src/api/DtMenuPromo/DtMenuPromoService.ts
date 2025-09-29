import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtMenuPromoDto } from "./DtMenuPromoModel";
import { MenuPromo_Repository } from "./DtMenuPromoRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtMenuPromoService {
    async findById(id: string): Promise<ServiceResponse<DtMenuPromoDto | null>> {
        try {
            const menuPromo = await MenuPromo_Repository.findById(id);
            return ServiceResponse.success(
                "Menu promo found",
                menuPromo,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding menu promo",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const MenuPromo_Service = new DtMenuPromoService();