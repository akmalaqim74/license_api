import type { Request, Response } from "express";
import { DtBranchMenuDto } from "./DtBranchMenuModel";
import { BranchMenu_Service } from "./DtBranchMenuService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtBranchMenuController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await BranchMenu_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const branchMenuController = new DtBranchMenuController();