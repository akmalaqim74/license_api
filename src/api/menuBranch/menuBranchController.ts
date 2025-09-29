import type { Request, RequestHandler, Response } from "express";

import { menuBranchService } from "@/api/menuBranch/menuBranchService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class MenuBranchController {
  /**
   * Add menu item to branch (or update if exists)
   */
  public addMenuToBranch: RequestHandler = async (req: Request, res: Response) => {
    const { menuItemGuid, branchGuid } = req.params;
    const serviceResponse = await menuBranchService.addMenuToBranch(menuItemGuid, branchGuid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get all menu items for a specific branch
   */
  public getBranchMenuItems: RequestHandler = async (req: Request, res: Response) => {
    const { branchGuid } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;
    const availableOnly = req.query.availableOnly === 'false' ? false : true;

    const serviceResponse = await menuBranchService.getBranchMenuItems(branchGuid, {
      limit,
      offset,
      availableOnly
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get specific menu-branch relationship
   */
  public getMenuBranchItem: RequestHandler = async (req: Request, res: Response) => {
    const { menuItemGuid, branchGuid } = req.params;
    const serviceResponse = await menuBranchService.getMenuBranchItem(menuItemGuid, branchGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update menu item settings for a branch
   */
  public updateMenuBranchItem: RequestHandler = async (req: Request, res: Response) => {
    const { menuItemGuid, branchGuid } = req.params;
    const serviceResponse = await menuBranchService.updateMenuBranchItem(menuItemGuid, branchGuid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Remove menu item from branch (soft delete)
   */
  public removeMenuFromBranch: RequestHandler = async (req: Request, res: Response) => {
    const { menuItemGuid, branchGuid } = req.params;
    const serviceResponse = await menuBranchService.removeMenuFromBranch(menuItemGuid, branchGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get all branches that serve a specific menu item
   */
  public getMenuItemBranches: RequestHandler = async (req: Request, res: Response) => {
    const { menuItemGuid } = req.params;
    const availableOnly = req.query.availableOnly === 'false' ? false : true;
    const serviceResponse = await menuBranchService.getMenuItemBranches(menuItemGuid, availableOnly);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Bulk add multiple menu items to a branch
   */
  public bulkAddMenusToBranch: RequestHandler = async (req: Request, res: Response) => {
    const { branchGuid } = req.params;
    const { menuItems } = req.body; // Array of {menuItemGuid, branchPrice?, isAvailable?}
    const serviceResponse = await menuBranchService.bulkAddMenusToBranch(branchGuid, menuItems);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get available categories for a branch
   */
  public getBranchCategories: RequestHandler = async (req: Request, res: Response) => {
    const { branchGuid } = req.params;
    const availableOnly = req.query.availableOnly === 'false' ? false : true;
    const serviceResponse = await menuBranchService.getBranchCategories(branchGuid, availableOnly);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get menu items by category for a branch
   */
  public getBranchMenuByCategory: RequestHandler = async (req: Request, res: Response) => {
    const { branchGuid, categoryId } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;
    const availableOnly = req.query.availableOnly === 'false' ? false : true;

    const serviceResponse = await menuBranchService.getBranchMenuByCategory(branchGuid, parseInt(categoryId), {
      limit,
      offset,
      availableOnly
    });
    return handleServiceResponse(serviceResponse, res);
  };
}

export const menuBranchController = new MenuBranchController();