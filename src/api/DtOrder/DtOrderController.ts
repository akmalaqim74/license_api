import type { Request, Response } from "express";
import { DtOrderDto } from "./DtOrderModel";
import { Order_Service } from "./DtOrderService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtOrderController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Order_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const orderController = new DtOrderController();