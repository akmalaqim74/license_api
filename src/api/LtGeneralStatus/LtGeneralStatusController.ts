import type { Request, Response } from "express";
import { LtGeneralStatusDto } from "./LtGeneralStatusModel";
import { GeneralStatus_Service } from "./LtGeneralStatusService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class LtGeneralStatusController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await GeneralStatus_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const generalStatusController = new LtGeneralStatusController();