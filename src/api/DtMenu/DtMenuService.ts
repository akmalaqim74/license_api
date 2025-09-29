import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtMenuDto } from "./DtMenuModel";
import { Menu_Repository } from "./DtMenuRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtMenuService {
    async findAll(): Promise<ServiceResponse<DtMenuDto[]>> {
        try {
            const menus = await Menu_Repository.findAll();
            return ServiceResponse.success(
                "Menus retrieved successfully",
                menus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving menus",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<DtMenuDto | null>> {
        try {
            const menu = await Menu_Repository.findById(id);
            if (!menu) {
                return ServiceResponse.failure(
                    "Menu not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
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

    async findByCategoryId(categoryId: string): Promise<ServiceResponse<DtMenuDto[]>> {
        try {
            const menus = await Menu_Repository.findByCategoryId(categoryId);
            return ServiceResponse.success(
                "Menus found for category",
                menus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding menus for category",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(menuData: any): Promise<ServiceResponse<DtMenuDto | null>> {
        try {
            const menu = await Menu_Repository.create(menuData);
            if (!menu) {
                return ServiceResponse.failure(
                    "Failed to create menu",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "Menu created successfully",
                menu,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating menu",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, menuData: any): Promise<ServiceResponse<DtMenuDto | null>> {
        try {
            const menu = await Menu_Repository.update(id, menuData);
            if (!menu) {
                return ServiceResponse.failure(
                    "Menu not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Menu updated successfully",
                menu,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating menu",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await Menu_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Menu not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Menu deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting menu",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Menu_Service = new DtMenuService();