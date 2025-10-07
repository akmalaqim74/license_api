import type { Request, Response } from "express";
import { DtOrderDto } from "./DtOrderModel";
import { Order_Service } from "./DtOrderService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtOrderController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await Order_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Order_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByStatus = async (req: Request, res: Response) => {
        const statusId = req.params.statusId as string;
        const serviceResponse = await Order_Service.findByStatus(statusId);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByBranchId = async (req: Request, res: Response) => {
        const branchId = req.params.branchId as string;
        const serviceResponse = await Order_Service.findByBranchId(branchId);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByUserGuid = async (req: Request, res: Response) => {
        const userGuid = req.params.userGuid as string;
        const serviceResponse = await Order_Service.findByUserGuid(userGuid);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const orderData = req.body;
        const serviceResponse = await Order_Service.create(orderData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const orderData = req.body;
        const serviceResponse = await Order_Service.update(id, orderData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Order_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const orderController = new DtOrderController();