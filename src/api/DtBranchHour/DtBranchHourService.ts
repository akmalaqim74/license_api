import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtBranchHourDto } from "./DtBranchHourModel";
import { BranchHour_Repository } from "./DtBranchHourRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtBranchHourService {
    async findAll(): Promise<ServiceResponse<DtBranchHourDto[]>> {
        try {
            const branchHours = await BranchHour_Repository.findAll();
            return ServiceResponse.success(
                "Branch hours retrieved successfully",
                branchHours,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving branch hours",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<DtBranchHourDto | null>> {
        try {
            const branchHour = await BranchHour_Repository.findById(id);
            if (!branchHour) {
                return ServiceResponse.failure(
                    "Branch hour not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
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

    async findByBranchId(branchId: string): Promise<ServiceResponse<DtBranchHourDto[]>> {
        try {
            const branchHours = await BranchHour_Repository.findByBranchId(branchId);
            return ServiceResponse.success(
                "Branch hours found for branch",
                branchHours,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding branch hours for branch",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(branchHourData: any): Promise<ServiceResponse<DtBranchHourDto | null>> {
        try {
            const branchHour = await BranchHour_Repository.create(branchHourData);
            if (!branchHour) {
                return ServiceResponse.failure(
                    "Failed to create branch hour",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "Branch hour created successfully",
                branchHour,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating branch hour",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, branchHourData: any): Promise<ServiceResponse<DtBranchHourDto | null>> {
        try {
            const branchHour = await BranchHour_Repository.update(id, branchHourData);
            if (!branchHour) {
                return ServiceResponse.failure(
                    "Branch hour not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Branch hour updated successfully",
                branchHour,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating branch hour",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await BranchHour_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Branch hour not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Branch hour deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting branch hour",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const BranchHour_Service = new DtBranchHourService();