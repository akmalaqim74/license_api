import type { Request, Response } from "express";
import { DtBranchHourDto } from "./DtBranchHourModel";
import { BranchHour_Service } from "./DtBranchHourService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtBranchHourController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await BranchHour_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await BranchHour_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByBranchId = async (req: Request, res: Response) => {
        const branchId = req.params.branchId as string;
        const serviceResponse = await BranchHour_Service.findByBranchId(branchId);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const branchHourData = req.body;
        const serviceResponse = await BranchHour_Service.create(branchHourData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const branchHourData = req.body;
        const serviceResponse = await BranchHour_Service.update(id, branchHourData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await BranchHour_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const branchHourController = new DtBranchHourController();