import type { Request, Response } from "express";
import { DtMenuDto } from "./DtMenuModel";
import { Menu_Service } from "./DtMenuService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtMenuController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Menu_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const menuController = new DtMenuController();