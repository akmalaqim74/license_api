import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtOrderDto } from "./DtOrderModel";
import { Order_Repository } from "./DtOrderRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtOrderService {
    async findAll(): Promise<ServiceResponse<DtOrderDto[]>> {
        try {
            const orders = await Order_Repository.findAll();
            return ServiceResponse.success(
                "Orders retrieved successfully",
                orders,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving orders",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<DtOrderDto | null>> {
        try {
            const order = await Order_Repository.findById(id);
            if (!order) {
                return ServiceResponse.failure(
                    "Order not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Order found",
                order,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding order",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByStatus(statusId: string): Promise<ServiceResponse<DtOrderDto[]>> {
        try {
            const orders = await Order_Repository.findByStatus(statusId);
            return ServiceResponse.success(
                "Orders found for status",
                orders,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding orders for status",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findByBranchId(branchId: string): Promise<ServiceResponse<DtOrderDto[]>> {
        try {
            const orders = await Order_Repository.findByBranchId(branchId);
            return ServiceResponse.success(
                "Orders found for branch",
                orders,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding orders for branch",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(orderData: any): Promise<ServiceResponse<DtOrderDto | null>> {
        try {
            const order = await Order_Repository.create(orderData);
            if (!order) {
                return ServiceResponse.failure(
                    "Failed to create order",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "Order created successfully",
                order,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating order",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, orderData: any): Promise<ServiceResponse<DtOrderDto | null>> {
        try {
            const order = await Order_Repository.update(id, orderData);
            if (!order) {
                return ServiceResponse.failure(
                    "Order not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Order updated successfully",
                order,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating order",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await Order_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Order not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Order deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting order",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const Order_Service = new DtOrderService();