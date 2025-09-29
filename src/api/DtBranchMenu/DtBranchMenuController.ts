import type { Request, Response } from "express";
import { DtBranchMenuDto } from "./DtBranchMenuModel";
import { BranchMenu_Service } from "./DtBranchMenuService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtBranchMenuController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await BranchMenu_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await BranchMenu_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByStatus = async (req: Request, res: Response) => {
        const status = parseInt(req.params.status);
        const serviceResponse = await BranchMenu_Service.findByStatus(status);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByBranchId = async (req: Request, res: Response) => {
        const branchId = req.params.branchId as string;
        const serviceResponse = await BranchMenu_Service.findByBranchId(branchId);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const branchMenuData = req.body;
        const serviceResponse = await BranchMenu_Service.create(branchMenuData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const branchMenuData = req.body;
        const serviceResponse = await BranchMenu_Service.update(id, branchMenuData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await BranchMenu_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const branchMenuController = new DtBranchMenuController();