import type { Request, Response } from "express";
import { LtGeneralLookupDto } from "./LtGeneralLookupModel";
import { GeneralLookup_Service } from "./LtGeneralLookupService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class LtGeneralLookupController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await GeneralLookup_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const generalLookupController = new LtGeneralLookupController();