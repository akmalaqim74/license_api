import { StatusCodes } from "http-status-codes";

import type { 
  UserFavorite, 
  UserFavoriteWithDetails, 
  FavoriteActionResponse, 
  BulkFavoriteResponse 
} from "@/api/userFavorite/userFavoriteModel";
import { userFavoriteRepository } from "@/api/userFavorite/userFavoriteRepository";
import { userRepository } from "@/api/user/userRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class UserFavoriteService {
  private readonly maxFavoritesPerUser = 100; // Limit favorites per user

  /**
   * Add item to user favorites
   */
  async addFavorite(userGuid: string, menuItemGuid: string): Promise<ServiceResponse<FavoriteActionResponse | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if menu item exists
      const menuItemExists = await userFavoriteRepository.menuItemExists(menuItemGuid);
      if (!menuItemExists) {
        return ServiceResponse.failure(
          "Menu item not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if already favorited
      const isAlreadyFavorited = await userFavoriteRepository.isFavorite(userGuid, menuItemGuid);
      if (isAlreadyFavorited) {
        return ServiceResponse.failure(
          "Item is already in favorites",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Check favorites limit
      const favoritesCount = await userFavoriteRepository.countUserFavorites(userGuid);
      if (favoritesCount >= this.maxFavoritesPerUser) {
        return ServiceResponse.failure(
          `Maximum ${this.maxFavoritesPerUser} favorites allowed per user`,
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Add to favorites
      await userFavoriteRepository.addFavorite(userGuid, menuItemGuid);

      const response: FavoriteActionResponse = {
        success: true,
        action: 'added',
        menuItemGuid,
        isFavorite: true,
      };

      return ServiceResponse.success(
        "Item added to favorites successfully",
        response,
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error adding favorite: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while adding favorite.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Remove item from user favorites
   */
  async removeFavorite(userGuid: string, menuItemGuid: string): Promise<ServiceResponse<FavoriteActionResponse | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if item is favorited
      const isFavorited = await userFavoriteRepository.isFavorite(userGuid, menuItemGuid);
      if (!isFavorited) {
        return ServiceResponse.failure(
          "Item is not in favorites",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Remove from favorites
      await userFavoriteRepository.removeFavorite(userGuid, menuItemGuid);

      const response: FavoriteActionResponse = {
        success: true,
        action: 'removed',
        menuItemGuid,
        isFavorite: false,
      };

      return ServiceResponse.success(
        "Item removed from favorites successfully",
        response,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error removing favorite: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while removing favorite.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Toggle favorite status (add if not favorited, remove if favorited)
   */
  async toggleFavorite(userGuid: string, menuItemGuid: string): Promise<ServiceResponse<FavoriteActionResponse | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if menu item exists
      const menuItemExists = await userFavoriteRepository.menuItemExists(menuItemGuid);
      if (!menuItemExists) {
        return ServiceResponse.failure(
          "Menu item not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check current favorite status
      const isCurrentlyFavorited = await userFavoriteRepository.isFavorite(userGuid, menuItemGuid);

      if (isCurrentlyFavorited) {
        // Remove from favorites
        await userFavoriteRepository.removeFavorite(userGuid, menuItemGuid);

        const response: FavoriteActionResponse = {
          success: true,
          action: 'toggled',
          menuItemGuid,
          isFavorite: false,
        };

        return ServiceResponse.success(
          "Item removed from favorites",
          response,
          StatusCodes.OK
        );
      } else {
        // Check favorites limit before adding
        const favoritesCount = await userFavoriteRepository.countUserFavorites(userGuid);
        if (favoritesCount >= this.maxFavoritesPerUser) {
          return ServiceResponse.failure(
            `Maximum ${this.maxFavoritesPerUser} favorites allowed per user`,
            null,
            StatusCodes.BAD_REQUEST
          );
        }

        // Add to favorites
        await userFavoriteRepository.addFavorite(userGuid, menuItemGuid);

        const response: FavoriteActionResponse = {
          success: true,
          action: 'toggled',
          menuItemGuid,
          isFavorite: true,
        };

        return ServiceResponse.success(
          "Item added to favorites",
          response,
          StatusCodes.OK
        );
      }
    } catch (ex) {
      const errorMessage = `Error toggling favorite: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while toggling favorite.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get all user favorites
   */
  async getUserFavorites(userGuid: string, criteria?: {
    categoryId?: number;
    branchGuid?: string;
    availableOnly?: boolean;
    includeMenuItemDetails?: boolean;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<ServiceResponse<UserFavoriteWithDetails[] | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      const favorites = await userFavoriteRepository.findUserFavorites(userGuid, criteria);

      return ServiceResponse.success(
        favorites.length === 0 ? "No favorites found for this user" : "User favorites retrieved successfully",
        favorites,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving user favorites: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving user favorites.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Check if item is favorited by user
   */
  async checkFavoriteStatus(userGuid: string, menuItemGuid: string): Promise<ServiceResponse<{ isFavorite: boolean } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if menu item exists
      const menuItemExists = await userFavoriteRepository.menuItemExists(menuItemGuid);
      if (!menuItemExists) {
        return ServiceResponse.failure(
          "Menu item not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      const isFavorite = await userFavoriteRepository.isFavorite(userGuid, menuItemGuid);

      return ServiceResponse.success(
        "Favorite status retrieved successfully",
        { isFavorite },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error checking favorite status: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while checking favorite status.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Bulk add/remove favorites
   */
  async bulkManageFavorites(
    userGuid: string,
    menuItemGuids: string[],
    action: 'add' | 'remove'
  ): Promise<ServiceResponse<BulkFavoriteResponse | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Validate menu items limit
      if (menuItemGuids.length > 50) {
        return ServiceResponse.failure(
          "Maximum 50 items can be processed at once",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // If adding, check favorites limit
      if (action === 'add') {
        const currentCount = await userFavoriteRepository.countUserFavorites(userGuid);
        if (currentCount + menuItemGuids.length > this.maxFavoritesPerUser) {
          return ServiceResponse.failure(
            `Adding ${menuItemGuids.length} items would exceed the maximum ${this.maxFavoritesPerUser} favorites limit`,
            null,
            StatusCodes.BAD_REQUEST
          );
        }
      }

      // Perform bulk operation
      const result = await userFavoriteRepository.bulkManageFavorites(userGuid, menuItemGuids, action);

      const totalRequested = menuItemGuids.length;
      const totalSuccessful = result.processed.filter(p => p.success).length;
      const totalFailed = result.processed.filter(p => !p.success).length;

      const response: BulkFavoriteResponse = {
        success: totalFailed === 0,
        action,
        processed: result.processed,
        totalRequested,
        totalProcessed: result.processed.length,
        totalSuccessful,
        totalFailed,
      };

      return ServiceResponse.success(
        `Bulk ${action} operation completed`,
        response,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error bulk managing favorites: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while bulk managing favorites.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get user favorites count
   */
  async getUserFavoritesCount(userGuid: string): Promise<ServiceResponse<{ count: number } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      const count = await userFavoriteRepository.countUserFavorites(userGuid);

      return ServiceResponse.success(
        "Favorites count retrieved successfully",
        { count },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error getting favorites count: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while getting favorites count.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get most favorited items (analytics/recommendations)
   */
  async getMostFavoritedItems(criteria?: {
    branchGuid?: string;
    categoryId?: number;
    limit?: number;
    days?: number;
  }): Promise<ServiceResponse<{ menuItemGuid: string; favoriteCount: number; menuItem?: any }[] | null>> {
    try {
      const mostFavorited = await userFavoriteRepository.getMostFavoritedItems(criteria);

      return ServiceResponse.success(
        "Most favorited items retrieved successfully",
        mostFavorited,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error getting most favorited items: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while getting most favorited items.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Clear all user favorites
   */
  async clearAllFavorites(userGuid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Get all user favorites
      const favorites = await userFavoriteRepository.findUserFavorites(userGuid, {
        includeMenuItemDetails: false,
      });

      if (favorites.length === 0) {
        return ServiceResponse.success(
          "No favorites to clear",
          { success: true },
          StatusCodes.OK
        );
      }

      // Remove all favorites
      const menuItemGuids = favorites.map(f => f.menuItemGuid);
      await userFavoriteRepository.bulkManageFavorites(userGuid, menuItemGuids, 'remove');

      return ServiceResponse.success(
        "All favorites cleared successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error clearing all favorites: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while clearing all favorites.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const userFavoriteService = new UserFavoriteService();