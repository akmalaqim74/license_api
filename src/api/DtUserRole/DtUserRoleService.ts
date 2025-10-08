import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtUserRoleDto, CreateDtUserRoleInput, UpdateDtUserRoleInput } from "./DtUserRoleModel";
import { UserRole_Repository } from "./DtUserRoleRepository";

class DtUserRoleService {
    async findById(id: number): Promise<ServiceResponse<DtUserRoleDto | null>> {
        try {
            const userRole = await UserRole_Repository.findById(id);
            if (!userRole) {
                return ServiceResponse.failure(
                    "User role not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User role found",
                userRole,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding user role",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByUserId(userId: number): Promise<ServiceResponse<DtUserRoleDto[]>> {
        try {
            const userRoles = await UserRole_Repository.findByUserId(userId);
            return ServiceResponse.success(
                "User roles retrieved successfully",
                userRoles,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving user roles",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findActiveByUserId(userId: number): Promise<ServiceResponse<DtUserRoleDto[]>> {
        try {
            const userRoles = await UserRole_Repository.findActiveByUserId(userId);
            return ServiceResponse.success(
                "Active user roles retrieved successfully",
                userRoles,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving active user roles",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async hasRole(userId: number, roleName: string): Promise<ServiceResponse<{ hasRole: boolean }>> {
        try {
            const hasRole = await UserRole_Repository.hasRole(userId, roleName);
            return ServiceResponse.success(
                hasRole ? "User has role" : "User does not have role",
                { hasRole },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error checking user role",
                { hasRole: false },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findAll(page: number = 1, limit: number = 10): Promise<ServiceResponse<{ data: DtUserRoleDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await UserRole_Repository.findAll(page, limit);
            return ServiceResponse.success(
                "User roles retrieved successfully",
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
                "Error retrieving user roles",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(userRoleData: CreateDtUserRoleInput): Promise<ServiceResponse<DtUserRoleDto | null>> {
        try {
            // Check if role already exists
            const existingRole = await UserRole_Repository.findByUserIdAndRole(
                userRoleData.usro_user_id,
                userRoleData.usro_role_name
            );

            if (existingRole) {
                return ServiceResponse.failure(
                    "User already has this role",
                    null,
                    StatusCodes.CONFLICT
                );
            }

            const newUserRole = await UserRole_Repository.create(userRoleData);
            return ServiceResponse.success(
                "User role created successfully",
                newUserRole,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating user role",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: number, userRoleData: UpdateDtUserRoleInput): Promise<ServiceResponse<DtUserRoleDto | null>> {
        try {
            const updatedUserRole = await UserRole_Repository.update(id, userRoleData);
            if (!updatedUserRole) {
                return ServiceResponse.failure(
                    "User role not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User role updated successfully",
                updatedUserRole,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating user role",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async setActive(id: number, isActive: boolean): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const updated = await UserRole_Repository.setActive(id, isActive);
            if (!updated) {
                return ServiceResponse.failure(
                    "User role not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                `User role ${isActive ? 'activated' : 'deactivated'} successfully`,
                { message: `User role ${isActive ? 'activated' : 'deactivated'} successfully` },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating user role status",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: number): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const deleted = await UserRole_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "User role not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User role deleted successfully",
                { message: "User role deleted successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting user role",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async deleteByUserId(userId: number): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const deleted = await UserRole_Repository.deleteByUserId(userId);
            if (!deleted) {
                return ServiceResponse.failure(
                    "No roles found for this user",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User roles deleted successfully",
                { message: "User roles deleted successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting user roles",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const UserRole_Service = new DtUserRoleService();
