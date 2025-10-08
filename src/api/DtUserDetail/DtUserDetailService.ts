import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtUserDetailDto, CreateDtUserDetailInput, UpdateDtUserDetailInput } from "./DtUserDetailModel";
import { UserDetail_Repository } from "./DtUserDetailRepository";

class DtUserDetailService {
    async findById(id: number): Promise<ServiceResponse<DtUserDetailDto | null>> {
        try {
            const userDetail = await UserDetail_Repository.findById(id);
            if (!userDetail) {
                return ServiceResponse.failure(
                    "User detail not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User detail found",
                userDetail,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding user detail",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByUserId(userId: number): Promise<ServiceResponse<DtUserDetailDto | null>> {
        try {
            const userDetail = await UserDetail_Repository.findByUserId(userId);
            if (!userDetail) {
                return ServiceResponse.failure(
                    "User detail not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User detail found",
                userDetail,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding user detail",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findAll(page: number = 1, limit: number = 10): Promise<ServiceResponse<{ data: DtUserDetailDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await UserDetail_Repository.findAll(page, limit);
            return ServiceResponse.success(
                "User details retrieved successfully",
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
                "Error retrieving user details",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(userDetailData: CreateDtUserDetailInput): Promise<ServiceResponse<DtUserDetailDto | null>> {
        try {
            const newUserDetail = await UserDetail_Repository.create(userDetailData);
            return ServiceResponse.success(
                "User detail created successfully",
                newUserDetail,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating user detail",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: number, userDetailData: UpdateDtUserDetailInput): Promise<ServiceResponse<DtUserDetailDto | null>> {
        try {
            const updatedUserDetail = await UserDetail_Repository.update(id, userDetailData);
            if (!updatedUserDetail) {
                return ServiceResponse.failure(
                    "User detail not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User detail updated successfully",
                updatedUserDetail,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating user detail",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async updateByUserId(userId: number, userDetailData: UpdateDtUserDetailInput): Promise<ServiceResponse<DtUserDetailDto | null>> {
        try {
            const updatedUserDetail = await UserDetail_Repository.updateByUserId(userId, userDetailData);
            if (!updatedUserDetail) {
                return ServiceResponse.failure(
                    "User detail not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User detail updated successfully",
                updatedUserDetail,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating user detail",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: number): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const deleted = await UserDetail_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "User detail not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User detail deleted successfully",
                { message: "User detail deleted successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting user detail",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async deleteByUserId(userId: number): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const deleted = await UserDetail_Repository.deleteByUserId(userId);
            if (!deleted) {
                return ServiceResponse.failure(
                    "User detail not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User detail deleted successfully",
                { message: "User detail deleted successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting user detail",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const UserDetail_Service = new DtUserDetailService();
