import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { LtGeneralLookupDto } from "./LtGeneralLookupModel";
import { GeneralLookup_Repository } from "./LtGeneralLookupRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class LtGeneralLookupService {
    async findAll(): Promise<ServiceResponse<LtGeneralLookupDto[]>> {
        try {
            const generalLookups = await GeneralLookup_Repository.findAll();
            return ServiceResponse.success(
                "General lookups retrieved successfully",
                generalLookups,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving general lookups",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<LtGeneralLookupDto | null>> {
        try {
            const generalLookup = await GeneralLookup_Repository.findById(id);
            if (!generalLookup) {
                return ServiceResponse.failure(
                    "General lookup not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "General lookup found",
                generalLookup,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding general lookup",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByCategory(category: string): Promise<ServiceResponse<LtGeneralLookupDto[]>> {
        try {
            const generalLookups = await GeneralLookup_Repository.findByCategory(category);
            return ServiceResponse.success(
                "General lookups found for category",
                generalLookups,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding general lookups for category",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(generalLookupData: any): Promise<ServiceResponse<LtGeneralLookupDto | null>> {
        try {
            const generalLookup = await GeneralLookup_Repository.create(generalLookupData);
            if (!generalLookup) {
                return ServiceResponse.failure(
                    "Failed to create general lookup",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "General lookup created successfully",
                generalLookup,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating general lookup",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, generalLookupData: any): Promise<ServiceResponse<LtGeneralLookupDto | null>> {
        try {
            const generalLookup = await GeneralLookup_Repository.update(id, generalLookupData);
            if (!generalLookup) {
                return ServiceResponse.failure(
                    "General lookup not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "General lookup updated successfully",
                generalLookup,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating general lookup",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await GeneralLookup_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "General lookup not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "General lookup deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting general lookup",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const GeneralLookup_Service = new LtGeneralLookupService();