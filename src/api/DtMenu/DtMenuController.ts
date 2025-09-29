import type { Request, Response } from "express";
import { DtMenuDto } from "./DtMenuModel";
import { Menu_Service } from "./DtMenuService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtMenuController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await Menu_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Menu_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByCategoryId = async (req: Request, res: Response) => {
        const categoryId = req.params.categoryId as string;
        const serviceResponse = await Menu_Service.findByCategoryId(categoryId);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const menuData = req.body;
        const serviceResponse = await Menu_Service.create(menuData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const menuData = req.body;
        const serviceResponse = await Menu_Service.update(id, menuData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await Menu_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const menuController = new DtMenuController();