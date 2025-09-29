import type { Request, Response } from "express";
import { LtCategoryDto } from "./LtCategoryModel";
import { Category_Service } from "./LtCategoryService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class LtCategoryController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await Category_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Category_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const categoryData = req.body;
        const serviceResponse = await Category_Service.create(categoryData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const categoryData = req.body;
        const serviceResponse = await Category_Service.update(id, categoryData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Category_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const categoryController = new LtCategoryController();