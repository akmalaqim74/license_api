import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtMenuPromoDto } from "./DtMenuPromoModel";
import { MenuPromo_Repository } from "./DtMenuPromoRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtMenuPromoService {
    async findAll(): Promise<ServiceResponse<DtMenuPromoDto[]>> {
        try {
            const menuPromos = await MenuPromo_Repository.findAll();
            return ServiceResponse.success(
                "Menu promos retrieved successfully",
                menuPromos,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving menu promos",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<DtMenuPromoDto | null>> {
        try {
            const menuPromo = await MenuPromo_Repository.findById(id);
            if (!menuPromo) {
                return ServiceResponse.failure(
                    "Menu promo not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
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

    async findByStatus(status: string): Promise<ServiceResponse<DtMenuPromoDto[]>> {
        try {
            const menuPromos = await MenuPromo_Repository.findByStatus(status);
            return ServiceResponse.success(
                "Menu promos found by status",
                menuPromos,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding menu promos by status",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByBranchMenuId(branchMenuId: string): Promise<ServiceResponse<DtMenuPromoDto[]>> {
        try {
            const menuPromos = await MenuPromo_Repository.findByBranchMenuId(branchMenuId);
            return ServiceResponse.success(
                "Menu promos found for branch menu",
                menuPromos,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding menu promos for branch menu",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(menuPromoData: any): Promise<ServiceResponse<DtMenuPromoDto | null>> {
        try {
            const menuPromo = await MenuPromo_Repository.create(menuPromoData);
            if (!menuPromo) {
                return ServiceResponse.failure(
                    "Failed to create menu promo",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "Menu promo created successfully",
                menuPromo,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating menu promo",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, menuPromoData: any): Promise<ServiceResponse<DtMenuPromoDto | null>> {
        try {
            const menuPromo = await MenuPromo_Repository.update(id, menuPromoData);
            if (!menuPromo) {
                return ServiceResponse.failure(
                    "Menu promo not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Menu promo updated successfully",
                menuPromo,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating menu promo",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await MenuPromo_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Menu promo not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Menu promo deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting menu promo",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const MenuPromo_Service = new DtMenuPromoService();