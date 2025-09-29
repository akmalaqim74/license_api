import type { Request, Response } from "express";
import { LtGeneralLookupDto } from "./LtGeneralLookupModel";
import { GeneralLookup_Service } from "./LtGeneralLookupService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class LtGeneralLookupController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await GeneralLookup_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await GeneralLookup_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByCategory = async (req: Request, res: Response) => {
        const category = req.params.category as string;
        const serviceResponse = await GeneralLookup_Service.findByCategory(category);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const generalLookupData = req.body;
        const serviceResponse = await GeneralLookup_Service.create(generalLookupData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const generalLookupData = req.body;
        const serviceResponse = await GeneralLookup_Service.update(id, generalLookupData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await GeneralLookup_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const generalLookupController = new LtGeneralLookupController();