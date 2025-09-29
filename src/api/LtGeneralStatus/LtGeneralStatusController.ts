import type { Request, Response } from "express";
import { LtGeneralStatusDto } from "./LtGeneralStatusModel";
import { GeneralStatus_Service } from "./LtGeneralStatusService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class LtGeneralStatusController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await GeneralStatus_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await GeneralStatus_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const generalStatusData = req.body;
        const serviceResponse = await GeneralStatus_Service.create(generalStatusData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const generalStatusData = req.body;
        const serviceResponse = await GeneralStatus_Service.update(id, generalStatusData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await GeneralStatus_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const generalStatusController = new LtGeneralStatusController();