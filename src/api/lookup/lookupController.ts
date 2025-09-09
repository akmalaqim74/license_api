import type { Request, RequestHandler, Response } from "express";

import { lookupService } from "@/api/lookup/lookupService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class LookupController {
  // Status controller methods
  /**
   * Get all statuses with optional filtering
   */
  public getStatuses: RequestHandler = async (req: Request, res: Response) => {
    const { category, isActive } = req.query as any;
    
    const serviceResponse = await lookupService.getStatuses({
      category,
      isActive: isActive !== undefined ? isActive : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get status by ID
   */
  public getStatusById: RequestHandler = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const serviceResponse = await lookupService.getStatusById(id);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Create new status
   */
  public createStatus: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await lookupService.createStatus(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update status
   */
  public updateStatus: RequestHandler = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const serviceResponse = await lookupService.updateStatus(id, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Delete status
   */
  public deleteStatus: RequestHandler = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const serviceResponse = await lookupService.deleteStatus(id);
    return handleServiceResponse(serviceResponse, res);
  };

  // Menu Category controller methods
  /**
   * Get all menu categories with optional filtering
   */
  public getMenuCategories: RequestHandler = async (req: Request, res: Response) => {
    const { isActive, isDeleted } = req.query as any;
    
    const serviceResponse = await lookupService.getMenuCategories({
      isActive: isActive !== undefined ? isActive : undefined,
      isDeleted: isDeleted !== undefined ? isDeleted : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get menu category by ID
   */
  public getMenuCategoryById: RequestHandler = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const serviceResponse = await lookupService.getMenuCategoryById(id);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get menu category by slug
   */
  public getMenuCategoryBySlug: RequestHandler = async (req: Request, res: Response) => {
    const slug = req.params.slug;
    const serviceResponse = await lookupService.getMenuCategoryBySlug(slug);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Create new menu category
   */
  public createMenuCategory: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await lookupService.createMenuCategory(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update menu category
   */
  public updateMenuCategory: RequestHandler = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const serviceResponse = await lookupService.updateMenuCategory(id, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Delete menu category
   */
  public deleteMenuCategory: RequestHandler = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const serviceResponse = await lookupService.deleteMenuCategory(id);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Seed common statuses (admin endpoint)
   */
  public seedCommonStatuses: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await lookupService.seedCommonStatuses();
    return handleServiceResponse(serviceResponse, res);
  };
}

export const lookupController = new LookupController();