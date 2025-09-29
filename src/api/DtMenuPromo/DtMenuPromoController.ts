import type { Request, Response } from "express";
import { DtMenuPromoDto } from "./DtMenuPromoModel";
import { MenuPromo_Service } from "./DtMenuPromoService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtMenuPromoController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await MenuPromo_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const menuPromoController = new DtMenuPromoController();