import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { LtCategoryDto } from "./LtCategoryModel";
import { Category_Repository } from "./LtCategoryRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class LtCategoryService {
    async findById(id: string): Promise<ServiceResponse<LtCategoryDto | null>> {
        try {
            const category = await Category_Repository.findById(id);
            return ServiceResponse.success(
                "Category found",
                category,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding category",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Category_Service = new LtCategoryService();