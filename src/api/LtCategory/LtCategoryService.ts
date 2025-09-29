import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { LtCategoryDto } from "./LtCategoryModel";
import { Category_Repository } from "./LtCategoryRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class LtCategoryService {
    async findAll(): Promise<ServiceResponse<LtCategoryDto[]>> {
        try {
            const categories = await Category_Repository.findAll();
            return ServiceResponse.success(
                "Categories retrieved successfully",
                categories,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving categories",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<LtCategoryDto | null>> {
        try {
            const category = await Category_Repository.findById(id);
            if (!category) {
                return ServiceResponse.failure(
                    "Category not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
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

    async create(categoryData: any): Promise<ServiceResponse<LtCategoryDto | null>> {
        try {
            const category = await Category_Repository.create(categoryData);
            if (!category) {
                return ServiceResponse.failure(
                    "Failed to create category",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "Category created successfully",
                category,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating category",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, categoryData: any): Promise<ServiceResponse<LtCategoryDto | null>> {
        try {
            const category = await Category_Repository.update(id, categoryData);
            if (!category) {
                return ServiceResponse.failure(
                    "Category not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Category updated successfully",
                category,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating category",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await Category_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Category not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Category deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting category",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Category_Service = new LtCategoryService();