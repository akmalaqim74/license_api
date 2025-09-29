import { StatusCodes } from "http-status-codes";

import type { MenuBranch } from "@/api/menuBranch/menuBranchModel";
import { menuBranchRepository } from "@/api/menuBranch/menuBranchRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class MenuBranchService {
  /**
   * Add menu item to branch
   */
  async addMenuToBranch(
    menuItemGuid: string, 
    branchGuid: string, 
    data: Partial<MenuBranch>
  ): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Check if relationship already exists
      const existing = await menuBranchRepository.findByMenuAndBranch(menuItemGuid, branchGuid);
      
      if (existing && !existing.isDeleted) {
        return ServiceResponse.failure(
          "Menu item already exists for this branch",
          null,
          StatusCodes.CONFLICT
        );
      }

      let guid: string;
      
      if (existing && existing.isDeleted) {
        // Restore soft-deleted record
        guid = await menuBranchRepository.restore(existing.guid, data);
      } else {
        // Create new relationship
        const menuBranchData = {
          menuItemGuid,
          branchGuid,
          branchPrice: data.branchPrice,
          isAvailable: data.isAvailable ?? true
        };
        guid = await menuBranchRepository.create(menuBranchData);
      }

      return ServiceResponse.success(
        "Menu item added to branch successfully",
        { guid },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error adding menu to branch: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while adding menu item to branch.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get all menu items for a branch
   */
  async getBranchMenuItems(
    branchGuid: string, 
    options: { limit?: number; offset?: number; availableOnly?: boolean }
  ): Promise<ServiceResponse<any[] | null>> {
    try {
      const menuItems = await menuBranchRepository.findByBranch(branchGuid, options);
      
      return ServiceResponse.success(
        "Branch menu items retrieved successfully",
        menuItems,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving branch menu items: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving branch menu items.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get specific menu-branch relationship
   */
  async getMenuBranchItem(menuItemGuid: string, branchGuid: string): Promise<ServiceResponse<MenuBranch | null>> {
    try {
      const menuBranchItem = await menuBranchRepository.findByMenuAndBranch(menuItemGuid, branchGuid);
      
      if (!menuBranchItem || menuBranchItem.isDeleted) {
        return ServiceResponse.failure(
          "Menu item not found for this branch",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Menu branch item retrieved successfully",
        menuBranchItem,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu branch item: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu branch item.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update menu item settings for a branch
   */
  async updateMenuBranchItem(
    menuItemGuid: string, 
    branchGuid: string, 
    updateData: Partial<MenuBranch>
  ): Promise<ServiceResponse<MenuBranch | null>> {
    try {
      const existing = await menuBranchRepository.findByMenuAndBranch(menuItemGuid, branchGuid);
      
      if (!existing || existing.isDeleted) {
        return ServiceResponse.failure(
          "Menu item not found for this branch",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      const updated = await menuBranchRepository.update(existing.guid, updateData);
      
      return ServiceResponse.success(
        "Menu branch item updated successfully",
        updated,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating menu branch item: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating menu branch item.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Remove menu item from branch (soft delete)
   */
  async removeMenuFromBranch(menuItemGuid: string, branchGuid: string): Promise<ServiceResponse<boolean | null>> {
    try {
      const existing = await menuBranchRepository.findByMenuAndBranch(menuItemGuid, branchGuid);
      
      if (!existing || existing.isDeleted) {
        return ServiceResponse.failure(
          "Menu item not found for this branch",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      await menuBranchRepository.softDelete(existing.guid);
      
      return ServiceResponse.success(
        "Menu item removed from branch successfully",
        true,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error removing menu from branch: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while removing menu item from branch.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get all branches that serve a specific menu item
   */
  async getMenuItemBranches(menuItemGuid: string, availableOnly: boolean = true): Promise<ServiceResponse<any[] | null>> {
    try {
      const branches = await menuBranchRepository.findByMenuItem(menuItemGuid, availableOnly);
      
      return ServiceResponse.success(
        "Menu item branches retrieved successfully",
        branches,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu item branches: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu item branches.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Bulk add multiple menu items to a branch
   */
  async bulkAddMenusToBranch(
    branchGuid: string, 
    menuItems: Array<{ menuItemGuid: string; branchPrice?: number; isAvailable?: boolean }>
  ): Promise<ServiceResponse<{ added: number; errors: string[] } | null>> {
    try {
      let added = 0;
      const errors: string[] = [];

      for (const menuItem of menuItems) {
        try {
          const result = await this.addMenuToBranch(menuItem.menuItemGuid, branchGuid, {
            branchPrice: menuItem.branchPrice,
            isAvailable: menuItem.isAvailable
          });
          
          if (result.success) {
            added++;
          } else {
            errors.push(`${menuItem.menuItemGuid}: ${result.message}`);
          }
        } catch (error) {
          errors.push(`${menuItem.menuItemGuid}: ${(error as Error).message}`);
        }
      }

      return ServiceResponse.success(
        `Bulk operation completed. Added: ${added}, Errors: ${errors.length}`,
        { added, errors },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error in bulk add operation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred during bulk add operation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get available categories for a branch
   */
  async getBranchCategories(branchGuid: string, availableOnly: boolean = true): Promise<ServiceResponse<any[] | null>> {
    try {
      const categories = await menuBranchRepository.findCategoriesByBranch(branchGuid, availableOnly);
      
      return ServiceResponse.success(
        "Branch categories retrieved successfully",
        categories,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving branch categories: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving branch categories.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get menu items by category for a branch
   */
  async getBranchMenuByCategory(
    branchGuid: string,
    categoryId: number,
    options: { limit?: number; offset?: number; availableOnly?: boolean }
  ): Promise<ServiceResponse<any[] | null>> {
    try {
      const menuItems = await menuBranchRepository.findByBranchAndCategory(branchGuid, categoryId, options);
      
      return ServiceResponse.success(
        "Branch menu items by category retrieved successfully",
        menuItems,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving branch menu items by category: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving branch menu items by category.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const menuBranchService = new MenuBranchService();