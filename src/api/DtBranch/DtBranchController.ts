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

    public findAll: RequestHandler = async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const serviceResponse = await Branch_Service.findAll(page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public create: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await Branch_Service.create(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public update: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await Branch_Service.update(id, req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public delete: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await Branch_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    }
}

export const Branch_Controller = new DtBranchController();