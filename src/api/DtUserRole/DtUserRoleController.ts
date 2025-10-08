// ================== LIBRARY IMPORTS ==================
import { handleServiceResponse } from "@/common/utils/httpHandlers";
import type { Request, RequestHandler, Response } from "express";

// ================== CLASS IMPORTS ==================
import { UserRole_Service } from "./DtUserRoleService";

class DtUserRoleController {
    public findById: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await UserRole_Service.findById(parseInt(id));
        return handleServiceResponse(serviceResponse, res);
    }

    public findByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const serviceResponse = await UserRole_Service.findByUserId(parseInt(userId));
        return handleServiceResponse(serviceResponse, res);
    }

    public findActiveByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const serviceResponse = await UserRole_Service.findActiveByUserId(parseInt(userId));
        return handleServiceResponse(serviceResponse, res);
    }

    public hasRole: RequestHandler = async (req: Request, res: Response) => {
        const { userId, roleName } = req.params;
        const serviceResponse = await UserRole_Service.hasRole(parseInt(userId), roleName);
        return handleServiceResponse(serviceResponse, res);
    }

    public findAll: RequestHandler = async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const serviceResponse = await UserRole_Service.findAll(page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public create: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await UserRole_Service.create(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public update: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await UserRole_Service.update(parseInt(id), req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public setActive: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { isActive } = req.body;
        const serviceResponse = await UserRole_Service.setActive(parseInt(id), isActive);
        return handleServiceResponse(serviceResponse, res);
    }

    public delete: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await UserRole_Service.delete(parseInt(id));
        return handleServiceResponse(serviceResponse, res);
    }

    public deleteByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const serviceResponse = await UserRole_Service.deleteByUserId(parseInt(userId));
        return handleServiceResponse(serviceResponse, res);
    }
}

export const UserRole_Controller = new DtUserRoleController();
