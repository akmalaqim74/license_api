import type { Request, Response } from "express";
import { DtBranchHourDto } from "./DtBranchHourModel";
import { BranchHour_Service } from "./DtBranchHourService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtBranchHourController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await BranchHour_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const branchHourController = new DtBranchHourController();