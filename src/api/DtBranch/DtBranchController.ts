// ================== LIBRARY IMPORTS ==================
import { handleServiceResponse } from "@/common/utils/httpHandlers";
import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";


// ================== CLASS IMPORTS ==================
import { Branch_Service } from "./DtBranchService";


class DtBranchController {
    public findById: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await Branch_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    }

    // public static findAll: RequestHandler = async (req: Request, res: Response) => {
    //     const serviceResponse = await Branch_Service.findAll();
    //     return handleServiceResponse(serviceResponse, res);
    // }

}

export const Branch_Controller = new DtBranchController();