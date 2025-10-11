import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtOrderDto } from "./DtOrderModel";
import { Order_Repository } from "./DtOrderRepository";
import { BranchMenu_Repository } from "@/api/DtBranchMenu/DtBranchMenuRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";
import { DateUtils } from "@/common/utils/dateUtils";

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

    async findByUserGuid(userGuid: string): Promise<ServiceResponse<DtOrderDto[]>> {
        try {
            const orders = await Order_Repository.findByUserGuid(userGuid);
            return ServiceResponse.success(
                "Orders found for user",
                orders,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding orders for user",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(orderData: any): Promise<ServiceResponse<DtOrderDto | null>> {
        try {
            const { items, ...orderFields } = orderData;

            // Validate items exist
            if (!items || items.length === 0) {
                return ServiceResponse.failure(
                    "Order must contain at least one item",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }


            const menuIds = items.map((item: any) => item.orim_brme_id.toString());
            const branchMenus = await BranchMenu_Repository.findByIds(menuIds);
            const branchMenuMap = new Map(
                branchMenus.map(menu => [menu.brme_id.toString(), menu])
            );
            const missingIds = menuIds.filter((id: string) => !branchMenuMap.has(id));
            if (missingIds.length > 0) {
                return ServiceResponse.failure(
                    `Menu items not found: ${missingIds.join(', ')}`,
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            let totalAmount = 0;
            let totalDiscountAmount = 0;
            const enrichedItems = [];

            for (const item of items) {
                const branchMenu = branchMenuMap.get(item.orim_brme_id.toString())!;
                const unitPrice = branchMenu.brme_price;
                let itemDiscount = 0;

                // Check if menu has active promotion
                if (branchMenu.isPromotion === 1 && branchMenu.promotion) {
                    const promoPercentage = branchMenu.promotion.mepr_percentage;
                    // Calculate discount per item, then multiply by quantity
                    itemDiscount = (unitPrice * promoPercentage / 100) * item.orim_quantity;
                }

                // Calculate item total (after discount)
                const itemSubtotal = unitPrice * item.orim_quantity;
                const itemTotal = itemSubtotal - itemDiscount;

                totalAmount += itemTotal;
                totalDiscountAmount += itemDiscount;

                enrichedItems.push({
                    orim_brme_id: item.orim_brme_id,
                    orim_quantity: item.orim_quantity,
                    orim_unit_price: unitPrice,
                    orim_discount: itemDiscount,
                    orim_total_price: itemTotal,
                    orim_customization: item.orim_customization,
                    orim_special_instruction: item.orim_special_instruction,
                    // Include promotion info for display
                    promotion: branchMenu.isPromotion === 1 && branchMenu.promotion ? {
                        mepr_id: branchMenu.promotion.mepr_id,
                        mepr_percentage: branchMenu.promotion.mepr_percentage,
                        mepr_description: branchMenu.promotion.mepr_description,
                    } : null,
                });
            }

            // Calculate tax (6% - you can make this configurable)
            const TAX_RATE = 0.06;
            const taxAmount = totalAmount * TAX_RATE;

            // Total discount from promotions
            const discountAmount = totalDiscountAmount;

            // Calculate final amount
            const finalAmount = totalAmount + taxAmount;

            // Prepare order data with calculated values
            const completeOrderData = {
                ...orderFields,
                odr_created_date: DateUtils.getMalaysianTime(),
                odr_total_amount: totalAmount,
                odr_tax: taxAmount,
                odr_discount_amount: discountAmount,
                odr_final_amount: finalAmount,
                items: enrichedItems,
            };

            const order = await Order_Repository.create(completeOrderData);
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