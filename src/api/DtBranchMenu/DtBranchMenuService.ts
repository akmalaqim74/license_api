import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtBranchMenuDto } from "./DtBranchMenuModel";
import { BranchMenu_Repository } from "./DtBranchMenuRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtBranchMenuService {
    async findAll(): Promise<ServiceResponse<DtBranchMenuDto[]>> {
        try {
            const branchMenus = await BranchMenu_Repository.findAll();
            return ServiceResponse.success(
                "Branch menus retrieved successfully",
                branchMenus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving branch menus",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<DtBranchMenuDto | null>> {
        try {
            const branchMenu = await BranchMenu_Repository.findById(id);
            if (!branchMenu) {
                return ServiceResponse.failure(
                    "Branch menu not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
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

    async findByStatus(status: number): Promise<ServiceResponse<DtBranchMenuDto[]>> {
        try {
            const branchMenus = await BranchMenu_Repository.findByStatus(status);
            return ServiceResponse.success(
                "Branch menus found by status",
                branchMenus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding branch menus by status",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByBranchId(branchId: string): Promise<ServiceResponse<DtBranchMenuDto[]>> {
        try {
            const branchMenus = await BranchMenu_Repository.findByBranchId(branchId);
            return ServiceResponse.success(
                "Branch menus found for branch",
                branchMenus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding branch menus for branch",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(branchMenuData: any): Promise<ServiceResponse<DtBranchMenuDto | null>> {
        try {
            const branchMenu = await BranchMenu_Repository.create(branchMenuData);
            if (!branchMenu) {
                return ServiceResponse.failure(
                    "Failed to create branch menu",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "Branch menu created successfully",
                branchMenu,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating branch menu",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, branchMenuData: any): Promise<ServiceResponse<DtBranchMenuDto | null>> {
        try {
            const branchMenu = await BranchMenu_Repository.update(id, branchMenuData);
            if (!branchMenu) {
                return ServiceResponse.failure(
                    "Branch menu not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Branch menu updated successfully",
                branchMenu,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating branch menu",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await BranchMenu_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Branch menu not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Branch menu deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting branch menu",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const BranchMenu_Service = new DtBranchMenuService();