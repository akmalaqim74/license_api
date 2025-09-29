import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { LtGeneralStatusDto } from "./LtGeneralStatusModel";
import { GeneralStatus_Repository } from "./LtGeneralStatusRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class LtGeneralStatusService {
    async findAll(): Promise<ServiceResponse<LtGeneralStatusDto[]>> {
        try {
            const generalStatuses = await GeneralStatus_Repository.findAll();
            return ServiceResponse.success(
                "General statuses retrieved successfully",
                generalStatuses,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving general statuses",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<LtGeneralStatusDto | null>> {
        try {
            const generalStatus = await GeneralStatus_Repository.findById(id);
            if (!generalStatus) {
                return ServiceResponse.failure(
                    "General status not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "General status found",
                generalStatus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding general status",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(generalStatusData: any): Promise<ServiceResponse<LtGeneralStatusDto | null>> {
        try {
            const generalStatus = await GeneralStatus_Repository.create(generalStatusData);
            if (!generalStatus) {
                return ServiceResponse.failure(
                    "Failed to create general status",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "General status created successfully",
                generalStatus,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating general status",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, generalStatusData: any): Promise<ServiceResponse<LtGeneralStatusDto | null>> {
        try {
            const generalStatus = await GeneralStatus_Repository.update(id, generalStatusData);
            if (!generalStatus) {
                return ServiceResponse.failure(
                    "General status not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "General status updated successfully",
                generalStatus,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating general status",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await GeneralStatus_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "General status not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "General status deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting general status",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const GeneralStatus_Service = new LtGeneralStatusService();