import type { Request, Response } from "express";
import { LtCategoryDto } from "./LtCategoryModel";
import { Category_Service } from "./LtCategoryService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class LtCategoryController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Category_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const categoryController = new LtCategoryController();