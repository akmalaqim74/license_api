import type { Request, RequestHandler, Response } from "express";

import { orderService } from "@/api/order/orderService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class OrderController {
  /**
   * Create a new order
   */
  public createOrder: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await orderService.createOrder(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get an order by GUID
   */
  public getOrder: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await orderService.findById(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get orders for a user
   */
  public getUserOrders: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const {
      status,
      orderType,
      fromDate,
      toDate,
      limit,
      offset
    } = req.query as any;

    const serviceResponse = await orderService.findByUser(userGuid, {
      status,
      orderType,
      fromDate,
      toDate,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update order status
   */
  public updateOrderStatus: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const { statusId, notes } = req.body;
    const serviceResponse = await orderService.updateOrderStatus(guid, statusId, notes);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Cancel order
   */
  public cancelOrder: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const { cancellationReason } = req.body;
    const serviceResponse = await orderService.cancelOrder(guid, cancellationReason);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Complete order
   */
  public completeOrder: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await orderService.completeOrder(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Search orders
   */
  public searchOrders: RequestHandler = async (req: Request, res: Response) => {
    const {
      branchGuid,
      userGuid,
      orderNumber,
      customerPhone,
      orderType,
      status,
      paymentStatus,
      fromDate,
      toDate,
      sortBy,
      sortOrder,
      limit,
      offset
    } = req.query as any;

    const serviceResponse = await orderService.searchOrders({
      branchGuid,
      userGuid,
      orderNumber,
      customerPhone,
      orderType,
      status,
      paymentStatus,
      fromDate,
      toDate,
      sortBy,
      sortOrder,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Reorder from existing order
   */
  public reorder: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await orderService.reorder(guid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };
}

export const orderController = new OrderController();