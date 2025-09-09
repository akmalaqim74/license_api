import { StatusCodes } from "http-status-codes";

import type { Order, OrderWithItems } from "@/api/order/orderModel";
import { orderRepository } from "@/api/order/orderRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class OrderService {
  /**
   * Create a new order
   */
  async createOrder(orderData: {
    userGuid?: string | null;
    branchGuid: string;
    branchTableGuid?: string | null;
    orderType: 'pickup' | 'dine_in';
    customerName: string;
    customerPhone: string;
    customerEmail?: string | null;
    pickupTime?: string | null;
    specialInstructions?: string | null;
    paymentMethod: string;
    items: Array<{
      menuItemGuid: string;
      quantity: number;
      unitPrice: number;
      customizationData?: any;
      specialInstructions?: string | null;
    }>;
  }): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Validate items
      if (!orderData.items || orderData.items.length === 0) {
        return ServiceResponse.failure(
          "Order must contain at least one item",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Calculate item totals
      const itemsWithTotals = orderData.items.map(item => ({
        ...item,
        totalPrice: item.unitPrice * item.quantity,
      }));

      // Create order
      const orderGuid = await orderRepository.create({
        ...orderData,
        pickupTime: orderData.pickupTime ? new Date(orderData.pickupTime) : null,
        items: itemsWithTotals,
      });

      return ServiceResponse.success(
        "Order created successfully",
        { guid: orderGuid },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating order: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating order.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve an order by GUID
   */
  async findById(guid: string): Promise<ServiceResponse<OrderWithItems | null>> {
    try {
      const order = await orderRepository.findById(guid);

      if (!order) {
        return ServiceResponse.failure(
          "Order not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Order retrieved successfully",
        order,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving order: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving order.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve orders for a user
   */
  async findByUser(userGuid: string, criteria?: {
    status?: string;
    orderType?: 'pickup' | 'dine_in';
    fromDate?: string;
    toDate?: string;
    limit?: number;
    offset?: number;
  }): Promise<ServiceResponse<OrderWithItems[] | null>> {
    try {
      const searchCriteria = {
        ...criteria,
        fromDate: criteria?.fromDate ? new Date(criteria.fromDate) : undefined,
        toDate: criteria?.toDate ? new Date(criteria.toDate) : undefined,
      };

      const orders = await orderRepository.findByUser(userGuid, searchCriteria);

      return ServiceResponse.success(
        orders.length === 0 ? "No orders found for this user" : "Orders retrieved successfully",
        orders,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving user orders: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving user orders.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update order status
   */
  async updateOrderStatus(guid: string, statusId: number, notes?: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if order exists
      const existingOrder = await orderRepository.findById(guid);
      if (!existingOrder) {
        return ServiceResponse.failure(
          "Order not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Update status
      await orderRepository.updateStatus(guid, statusId, notes);

      return ServiceResponse.success(
        "Order status updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating order status: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating order status.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Cancel order
   */
  async cancelOrder(guid: string, cancellationReason: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if order exists
      const existingOrder = await orderRepository.findById(guid);
      if (!existingOrder) {
        return ServiceResponse.failure(
          "Order not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if order can be cancelled (not already completed or cancelled)
      if (existingOrder.completedAt || existingOrder.cancelledAt) {
        return ServiceResponse.failure(
          "Order cannot be cancelled as it is already completed or cancelled",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Cancel order
      await orderRepository.cancel(guid, cancellationReason);

      return ServiceResponse.success(
        "Order cancelled successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error cancelling order: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while cancelling order.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Complete order
   */
  async completeOrder(guid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if order exists
      const existingOrder = await orderRepository.findById(guid);
      if (!existingOrder) {
        return ServiceResponse.failure(
          "Order not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if order can be completed (not already completed or cancelled)
      if (existingOrder.completedAt || existingOrder.cancelledAt) {
        return ServiceResponse.failure(
          "Order cannot be completed as it is already completed or cancelled",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Complete order
      await orderRepository.complete(guid);

      return ServiceResponse.success(
        "Order completed successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error completing order: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while completing order.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Search orders
   */
  async searchOrders(criteria: {
    branchGuid?: string;
    userGuid?: string;
    orderNumber?: string;
    customerPhone?: string;
    orderType?: 'pickup' | 'dine_in';
    status?: string;
    paymentStatus?: string;
    fromDate?: string;
    toDate?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<ServiceResponse<OrderWithItems[] | null>> {
    try {
      const searchCriteria = {
        ...criteria,
        fromDate: criteria.fromDate ? new Date(criteria.fromDate) : undefined,
        toDate: criteria.toDate ? new Date(criteria.toDate) : undefined,
      };

      const orders = await orderRepository.search(searchCriteria);

      return ServiceResponse.success(
        orders.length === 0 ? "No orders found matching criteria" : "Orders retrieved successfully",
        orders,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error searching orders: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while searching orders.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Reorder (create a new order based on an existing order)
   */
  async reorder(
    originalOrderGuid: string,
    customerData?: {
      branchGuid?: string;
      customerName?: string;
      customerPhone?: string;
      customerEmail?: string | null;
      pickupTime?: string | null;
      specialInstructions?: string | null;
    }
  ): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Get the original order
      const originalOrder = await orderRepository.findById(originalOrderGuid);
      if (!originalOrder) {
        return ServiceResponse.failure(
          "Original order not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Create new order data based on original order
      const newOrderData = {
        userGuid: originalOrder.userGuid,
        branchGuid: customerData?.branchGuid || originalOrder.branchGuid,
        branchTableGuid: originalOrder.branchTableGuid,
        orderType: originalOrder.orderType,
        customerName: customerData?.customerName || originalOrder.customerName,
        customerPhone: customerData?.customerPhone || originalOrder.customerPhone,
        customerEmail: customerData?.customerEmail !== undefined ? customerData.customerEmail : originalOrder.customerEmail,
        pickupTime: customerData?.pickupTime,
        specialInstructions: customerData?.specialInstructions !== undefined ? customerData.specialInstructions : originalOrder.specialInstructions,
        paymentMethod: originalOrder.paymentMethod,
        items: originalOrder.items.map(item => ({
          menuItemGuid: item.menuItemGuid,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          customizationData: item.customizationData,
          specialInstructions: item.specialInstructions,
        })),
      };

      // Create the new order
      return await this.createOrder(newOrderData);
    } catch (ex) {
      const errorMessage = `Error reordering: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while reordering.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const orderService = new OrderService();