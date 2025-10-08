import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtUserLogDto, CreateDtUserLogInput } from "./DtUserLogModel";
import { UserLog_Repository } from "./DtUserLogRepository";

class DtUserLogService {
    async findById(id: number): Promise<ServiceResponse<DtUserLogDto | null>> {
        try {
            const userLog = await UserLog_Repository.findById(id);
            if (!userLog) {
                return ServiceResponse.failure(
                    "User log not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User log found",
                userLog,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding user log",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByUserId(userId: number, page: number = 1, limit: number = 50): Promise<ServiceResponse<{ data: DtUserLogDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await UserLog_Repository.findByUserId(userId, page, limit);
            return ServiceResponse.success(
                "User logs retrieved successfully",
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
                "Error retrieving user logs",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByAction(action: string, page: number = 1, limit: number = 50): Promise<ServiceResponse<{ data: DtUserLogDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await UserLog_Repository.findByAction(action, page, limit);
            return ServiceResponse.success(
                "Logs retrieved successfully",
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
                "Error retrieving logs",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByUserIdAndAction(userId: number, action: string, page: number = 1, limit: number = 50): Promise<ServiceResponse<{ data: DtUserLogDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await UserLog_Repository.findByUserIdAndAction(userId, action, page, limit);
            return ServiceResponse.success(
                "Logs retrieved successfully",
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
                "Error retrieving logs",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findRecent(limit: number = 100): Promise<ServiceResponse<DtUserLogDto[]>> {
        try {
            const logs = await UserLog_Repository.findRecent(limit);
            return ServiceResponse.success(
                "Recent logs retrieved successfully",
                logs,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving recent logs",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByDateRange(startDate: Date, endDate: Date, page: number = 1, limit: number = 50): Promise<ServiceResponse<{ data: DtUserLogDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await UserLog_Repository.findByDateRange(startDate, endDate, page, limit);
            return ServiceResponse.success(
                "Logs retrieved successfully",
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
                "Error retrieving logs",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findAll(page: number = 1, limit: number = 50): Promise<ServiceResponse<{ data: DtUserLogDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await UserLog_Repository.findAll(page, limit);
            return ServiceResponse.success(
                "User logs retrieved successfully",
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
                "Error retrieving user logs",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(userLogData: CreateDtUserLogInput): Promise<ServiceResponse<DtUserLogDto | null>> {
        try {
            const newUserLog = await UserLog_Repository.create(userLogData);
            return ServiceResponse.success(
                "User log created successfully",
                newUserLog,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating user log",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async logAction(
        userId: number | undefined,
        action: string,
        ipAddress?: string,
        userAgent?: string,
        metadata?: Record<string, any>
    ): Promise<ServiceResponse<DtUserLogDto | null>> {
        try {
            const log = await UserLog_Repository.logAction(userId, action, ipAddress, userAgent, metadata);
            if (!log) {
                return ServiceResponse.failure(
                    "Error logging action",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }
            return ServiceResponse.success(
                "Action logged successfully",
                log,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error logging action",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async deleteOlderThan(days: number): Promise<ServiceResponse<{ deletedCount: number }>> {
        try {
            const deletedCount = await UserLog_Repository.deleteOlderThan(days);
            return ServiceResponse.success(
                `Deleted ${deletedCount} old logs`,
                { deletedCount },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting old logs",
                { deletedCount: 0 },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async deleteByUserId(userId: number): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const deleted = await UserLog_Repository.deleteByUserId(userId);
            if (!deleted) {
                return ServiceResponse.failure(
                    "No logs found for this user",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User logs deleted successfully",
                { message: "User logs deleted successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting user logs",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const UserLog_Service = new DtUserLogService();
