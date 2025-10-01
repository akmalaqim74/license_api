
import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtBranchDto, CreateDtBranchSchema, UpdateDtBranchSchema } from "./DtBranchModel";
import { Branch_Repository } from "./DtBranchRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtBranchService {
    async findById(id: string): Promise<ServiceResponse<DtBranchDto | null>> {
        try {
            const branch = await Branch_Repository.findById(id);
            if (!branch) {
                return ServiceResponse.failure(
                    "Branch not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Branch found",
                branch,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding branch",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findAll(page: number = 1, limit: number = 10): Promise<ServiceResponse<{ data: DtBranchDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await Branch_Repository.findAll(page, limit);
            return ServiceResponse.success(
                "Branches retrieved successfully",
                {
                    data: result.data,
                    total: result.total,
                    page,
                    limit
                },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving branches",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(branchData: CreateDtBranchSchema): Promise<ServiceResponse<DtBranchDto | null>> {
        try {
            const newBranch = await Branch_Repository.create(branchData);
            return ServiceResponse.success(
                "Branch created successfully",
                newBranch,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating branch",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, branchData: UpdateDtBranchSchema): Promise<ServiceResponse<DtBranchDto | null>> {
        try {
            const updatedBranch = await Branch_Repository.update(id, branchData);
            if (!updatedBranch) {
                return ServiceResponse.failure(
                    "Branch not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Branch updated successfully",
                updatedBranch,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating branch",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const deleted = await Branch_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Branch not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Branch deleted successfully",
                { message: "Branch deleted successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting branch",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Branch_Service = new DtBranchService();