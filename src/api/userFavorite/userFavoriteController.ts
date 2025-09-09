import type { Request, RequestHandler, Response } from "express";

import { userFavoriteService } from "@/api/userFavorite/userFavoriteService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class UserFavoriteController {
  /**
   * Add item to user favorites
   */
  public addFavorite: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const { menuItemGuid } = req.body;

    const serviceResponse = await userFavoriteService.addFavorite(userGuid, menuItemGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Remove item from user favorites
   */
  public removeFavorite: RequestHandler = async (req: Request, res: Response) => {
    const { userGuid, menuItemGuid } = req.params;

    const serviceResponse = await userFavoriteService.removeFavorite(userGuid, menuItemGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Toggle favorite status
   */
  public toggleFavorite: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const { menuItemGuid } = req.body;

    const serviceResponse = await userFavoriteService.toggleFavorite(userGuid, menuItemGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get all user favorites
   */
  public getUserFavorites: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const {
      categoryId,
      branchGuid,
      availableOnly,
      includeMenuItemDetails,
      limit,
      offset,
      sortBy,
      sortOrder
    } = req.query as any;

    const serviceResponse = await userFavoriteService.getUserFavorites(userGuid, {
      categoryId: categoryId ? parseInt(categoryId) : undefined,
      branchGuid,
      availableOnly: availableOnly === true || availableOnly === 'true',
      includeMenuItemDetails: includeMenuItemDetails === true || includeMenuItemDetails === 'true',
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      sortBy,
      sortOrder,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Check if item is favorited by user
   */
  public checkFavoriteStatus: RequestHandler = async (req: Request, res: Response) => {
    const { userGuid, menuItemGuid } = req.params;

    const serviceResponse = await userFavoriteService.checkFavoriteStatus(userGuid, menuItemGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Bulk add/remove favorites
   */
  public bulkManageFavorites: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const { action, menuItemGuids } = req.body;

    const serviceResponse = await userFavoriteService.bulkManageFavorites(userGuid, menuItemGuids, action);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get user favorites count
   */
  public getUserFavoritesCount: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;

    const serviceResponse = await userFavoriteService.getUserFavoritesCount(userGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Clear all user favorites
   */
  public clearAllFavorites: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;

    const serviceResponse = await userFavoriteService.clearAllFavorites(userGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get most favorited items (analytics/recommendations)
   */
  public getMostFavoritedItems: RequestHandler = async (req: Request, res: Response) => {
    const { branchGuid, categoryId, limit, days } = req.query as any;

    const serviceResponse = await userFavoriteService.getMostFavoritedItems({
      branchGuid,
      categoryId: categoryId ? parseInt(categoryId) : undefined,
      limit: limit ? parseInt(limit) : undefined,
      days: days ? parseInt(days) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };
}

export const userFavoriteController = new UserFavoriteController();