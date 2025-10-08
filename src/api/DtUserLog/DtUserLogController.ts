// ================== LIBRARY IMPORTS ==================
import { handleServiceResponse } from "@/common/utils/httpHandlers";
import type { Request, RequestHandler, Response } from "express";

// ================== CLASS IMPORTS ==================
import { UserLog_Service } from "./DtUserLogService";

class DtUserLogController {
    public findById: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await UserLog_Service.findById(parseInt(id));
        return handleServiceResponse(serviceResponse, res);
    }

    public findByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const serviceResponse = await UserLog_Service.findByUserId(parseInt(userId), page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public findByAction: RequestHandler = async (req: Request, res: Response) => {
        const { action } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const serviceResponse = await UserLog_Service.findByAction(action, page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public findByUserIdAndAction: RequestHandler = async (req: Request, res: Response) => {
        const { userId, action } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const serviceResponse = await UserLog_Service.findByUserIdAndAction(parseInt(userId), action, page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public findRecent: RequestHandler = async (req: Request, res: Response) => {
        const limit = parseInt(req.query.limit as string) || 100;
        const serviceResponse = await UserLog_Service.findRecent(limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public findByDateRange: RequestHandler = async (req: Request, res: Response) => {
        const { startDate, endDate } = req.query;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;

        if (!startDate || !endDate) {
            return res.status(400).json({ error: "startDate and endDate are required" });
        }

        const serviceResponse = await UserLog_Service.findByDateRange(
            new Date(startDate as string),
            new Date(endDate as string),
            page,
            limit
        );
        return handleServiceResponse(serviceResponse, res);
    }

    public findAll: RequestHandler = async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const serviceResponse = await UserLog_Service.findAll(page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    public create: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await UserLog_Service.create(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    public logAction: RequestHandler = async (req: Request, res: Response) => {
        const { userId, action, ipAddress, userAgent, metadata } = req.body;
        const serviceResponse = await UserLog_Service.logAction(userId, action, ipAddress, userAgent, metadata);
        return handleServiceResponse(serviceResponse, res);
    }

    public deleteOlderThan: RequestHandler = async (req: Request, res: Response) => {
        const { days } = req.params;
        const serviceResponse = await UserLog_Service.deleteOlderThan(parseInt(days));
        return handleServiceResponse(serviceResponse, res);
    }

    public deleteByUserId: RequestHandler = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const serviceResponse = await UserLog_Service.deleteByUserId(parseInt(userId));
        return handleServiceResponse(serviceResponse, res);
    }
}

export const UserLog_Controller = new DtUserLogController();
