import type { Request, Response } from "express";
import { DtMenuPromoDto } from "./DtMenuPromoModel";
import { MenuPromo_Service } from "./DtMenuPromoService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtMenuPromoController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await MenuPromo_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await MenuPromo_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByStatus = async (req: Request, res: Response) => {
        const status = req.params.status as string;
        const serviceResponse = await MenuPromo_Service.findByStatus(status);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByBranchMenuId = async (req: Request, res: Response) => {
        const branchMenuId = req.params.branchMenuId as string;
        const serviceResponse = await MenuPromo_Service.findByBranchMenuId(branchMenuId);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const menuPromoData = req.body;
        const serviceResponse = await MenuPromo_Service.create(menuPromoData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const menuPromoData = req.body;
        const serviceResponse = await MenuPromo_Service.update(id, menuPromoData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await MenuPromo_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const menuPromoController = new DtMenuPromoController();