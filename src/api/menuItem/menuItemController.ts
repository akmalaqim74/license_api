import type { Request, RequestHandler, Response } from "express";

import { menuItemService } from "@/api/menuItem/menuItemService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class MenuItemController {
  /**
   * Get all menu items
   */
  public getMenuItems: RequestHandler = async (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;
    const serviceResponse = await menuItemService.findAll(limit, offset);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get a menu item by GUID
   */
  public getMenuItem: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await menuItemService.findById(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get menu items by branch
   */
  public getBranchMenuItems: RequestHandler = async (req: Request, res: Response) => {
    const branchGuid = req.params.branchGuid;
    const {
      categoryId,
      search,
      isPopular,
      isNew,
      dietaryTags,
      maxPrice,
      minPrice,
      spiceLevel,
      availableOnly,
      sortBy,
      sortOrder,
      limit,
      offset
    } = req.query as any;

    const serviceResponse = await menuItemService.findByBranch(branchGuid, {
      categoryId: categoryId ? parseInt(categoryId) : undefined,
      search,
      isPopular: isPopular === 'true' ? true : isPopular === 'false' ? false : undefined,
      isNew: isNew === 'true' ? true : isNew === 'false' ? false : undefined,
      dietaryTags: dietaryTags ? dietaryTags.split(',') : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      spiceLevel: spiceLevel ? parseInt(spiceLevel) : undefined,
      availableOnly: availableOnly === 'true' ? true : availableOnly === 'false' ? false : true,
      sortBy,
      sortOrder: sortOrder === 'desc' ? 'desc' : 'asc',
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Create a new menu item
   */
  public createMenuItem: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await menuItemService.createMenuItem(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update a menu item
   */
  public updateMenuItem: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await menuItemService.updateMenuItem(guid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Delete a menu item
   */
  public deleteMenuItem: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await menuItemService.deleteMenuItem(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Create or update branch-specific menu item data
   */
  public createOrUpdateBranchMenuItem: RequestHandler = async (req: Request, res: Response) => {
    const { guid, branchGuid } = req.params;
    const serviceResponse = await menuItemService.createOrUpdateBranchMenuItem(guid, branchGuid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Search menu items
   */
  public searchMenuItems: RequestHandler = async (req: Request, res: Response) => {
    const {
      search,
      categoryId,
      branchGuid,
      isPopular,
      isNew,
      dietaryTags,
      maxPrice,
      minPrice,
      spiceLevel,
      availableOnly,
      sortBy,
      sortOrder,
      limit,
      offset
    } = req.query as any;

    const serviceResponse = await menuItemService.searchMenuItems({
      search,
      categoryId: categoryId ? parseInt(categoryId) : undefined,
      branchGuid,
      isPopular: isPopular === 'true' ? true : isPopular === 'false' ? false : undefined,
      isNew: isNew === 'true' ? true : isNew === 'false' ? false : undefined,
      dietaryTags: dietaryTags ? dietaryTags.split(',') : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      spiceLevel: spiceLevel ? parseInt(spiceLevel) : undefined,
      availableOnly: availableOnly === 'true' ? true : availableOnly === 'false' ? false : true,
      sortBy,
      sortOrder: sortOrder === 'desc' ? 'desc' : 'asc',
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };
}

export const menuItemController = new MenuItemController();