// ================== LIBRARY IMPORTS ==================
import { handleServiceResponse } from "@/common/utils/httpHandlers";
import type { Request, RequestHandler, Response } from "express";

// ================== CLASS IMPORTS ==================
import { UserDetail_Service } from "./DtUserDetailService";

class DtUserDetailController {
    public findById: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await UserDetail_Service.findById(parseInt(id));
        return handleServiceResponse(serviceResponse, res);
    }

    public findByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const serviceResponse = await UserDetail_Service.findByUserId(parseInt(userId));
        return handleServiceResponse(serviceResponse, res);
    }

    public findAll: RequestHandler = async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const serviceResponse = await UserDetail_Service.findAll(page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public create: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await UserDetail_Service.create(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public update: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await UserDetail_Service.update(parseInt(id), req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public updateByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const serviceResponse = await UserDetail_Service.updateByUserId(parseInt(userId), req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public delete: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await UserDetail_Service.delete(parseInt(id));
        return handleServiceResponse(serviceResponse, res);
    }

    public deleteByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const serviceResponse = await UserDetail_Service.deleteByUserId(parseInt(userId));
        return handleServiceResponse(serviceResponse, res);
    }
}

export const UserDetail_Controller = new DtUserDetailController();
