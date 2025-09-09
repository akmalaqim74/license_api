import { StatusCodes } from "http-status-codes";

import type { MenuItem } from "@/api/menuItem/menuItemModel";
import { menuItemRepository } from "@/api/menuItem/menuItemRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class MenuItemService {
  /**
   * Create a new menu item
   */
  async createMenuItem(menuItemData: Omit<MenuItem, "guid" | "createdAt" | "updatedAt" | "isDeleted">): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Check if menu item with same slug already exists
      const existingMenuItem = await menuItemRepository.findBySlug(menuItemData.slug);
      if (existingMenuItem) {
        return ServiceResponse.failure(
          "Menu item with this slug already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Create new menu item
      const menuItemGuid = await menuItemRepository.create(menuItemData);

      return ServiceResponse.success(
        "Menu item created successfully",
        { guid: menuItemGuid },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating menu item: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating menu item.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve all menu items
   */
  async findAll(limit?: number, offset?: number): Promise<ServiceResponse<MenuItem[] | null>> {
    try {
      const menuItems = await menuItemRepository.findAll(limit, offset);

      return ServiceResponse.success(
        menuItems.length === 0 ? "No menu items found" : "Menu items retrieved successfully",
        menuItems,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu items: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu items.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve a menu item by GUID
   */
  async findById(guid: string): Promise<ServiceResponse<MenuItem | null>> {
    try {
      const menuItem = await menuItemRepository.findById(guid);

      if (!menuItem) {
        return ServiceResponse.failure(
          "Menu item not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Menu item retrieved successfully",
        menuItem,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu item: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu item.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve menu items by branch
   */
  async findByBranch(branchGuid: string, criteria?: {
    categoryId?: number;
    search?: string;
    isPopular?: boolean;
    isNew?: boolean;
    dietaryTags?: string[];
    maxPrice?: number;
    minPrice?: number;
    spiceLevel?: number;
    availableOnly?: boolean;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<ServiceResponse<MenuItem[] | null>> {
    try {
      const menuItems = await menuItemRepository.findByBranch(branchGuid, criteria);

      return ServiceResponse.success(
        menuItems.length === 0 ? "No menu items found for this branch" : "Menu items retrieved successfully",
        menuItems,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu items for branch: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu items for branch.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update a menu item
   */
  async updateMenuItem(guid: string, menuItemData: Partial<Omit<MenuItem, "guid" | "createdAt" | "updatedAt">>): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if menu item exists
      const existingMenuItem = await menuItemRepository.findById(guid);

      if (!existingMenuItem) {
        return ServiceResponse.failure(
          "Menu item not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // If updating slug, check if it already exists for another menu item
      if (menuItemData.slug && menuItemData.slug !== existingMenuItem.slug) {
        const menuItemWithSlug = await menuItemRepository.findBySlug(menuItemData.slug);
        if (menuItemWithSlug && menuItemWithSlug.guid !== guid) {
          return ServiceResponse.failure(
            "Slug already in use by another menu item",
            null,
            StatusCodes.CONFLICT
          );
        }
      }

      // Update menu item
      await menuItemRepository.update(guid, menuItemData);

      return ServiceResponse.success(
        "Menu item updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating menu item: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating menu item.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Delete a menu item
   */
  async deleteMenuItem(guid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if menu item exists
      const existingMenuItem = await menuItemRepository.findById(guid);

      if (!existingMenuItem) {
        return ServiceResponse.failure(
          "Menu item not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Soft delete menu item
      await menuItemRepository.delete(guid);

      return ServiceResponse.success(
        "Menu item deleted successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error deleting menu item: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while deleting menu item.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Create or update branch-specific menu item data
   */
  async createOrUpdateBranchMenuItem(
    menuItemGuid: string,
    branchGuid: string,
    data: {
      isAvailable?: boolean;
      priceOverride?: number | null;
      estimatedPrepTime?: number | null;
    }
  ): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if menu item exists
      const existingMenuItem = await menuItemRepository.findById(menuItemGuid);
      if (!existingMenuItem) {
        return ServiceResponse.failure(
          "Menu item not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Create or update branch menu item association
      await menuItemRepository.createOrUpdateBranchMenuItem(menuItemGuid, branchGuid, data);

      return ServiceResponse.success(
        "Branch menu item updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating branch menu item: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating branch menu item.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Search menu items across all branches
   */
  async searchMenuItems(criteria: {
    search?: string;
    categoryId?: number;
    branchGuid?: string;
    isPopular?: boolean;
    isNew?: boolean;
    dietaryTags?: string[];
    maxPrice?: number;
    minPrice?: number;
    spiceLevel?: number;
    availableOnly?: boolean;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<ServiceResponse<MenuItem[] | null>> {
    try {
      let menuItems: MenuItem[];

      if (criteria.branchGuid) {
        // Search within a specific branch
        menuItems = await menuItemRepository.findByBranch(criteria.branchGuid, criteria);
      } else {
        // Search all menu items (without branch-specific data)
        menuItems = await menuItemRepository.findAll(criteria.limit, criteria.offset);
        
        // Apply filters manually since we're not using branch-specific search
        if (criteria.search) {
          const searchTerm = criteria.search.toLowerCase();
          menuItems = menuItems.filter(item =>
            item.name.toLowerCase().includes(searchTerm) ||
            item.description?.toLowerCase().includes(searchTerm) ||
            item.ingredients.some(ing => ing.toLowerCase().includes(searchTerm))
          );
        }

        if (criteria.categoryId) {
          menuItems = menuItems.filter(item => item.menuCategoryId === criteria.categoryId);
        }

        if (criteria.isPopular) {
          menuItems = menuItems.filter(item => item.isPopular === criteria.isPopular);
        }

        if (criteria.isNew) {
          menuItems = menuItems.filter(item => item.isNew === criteria.isNew);
        }

        if (criteria.dietaryTags && criteria.dietaryTags.length > 0) {
          menuItems = menuItems.filter(item =>
            criteria.dietaryTags!.some(tag => item.dietaryTags.includes(tag))
          );
        }

        if (criteria.minPrice !== undefined) {
          menuItems = menuItems.filter(item => item.price >= criteria.minPrice!);
        }

        if (criteria.maxPrice !== undefined) {
          menuItems = menuItems.filter(item => item.price <= criteria.maxPrice!);
        }

        if (criteria.spiceLevel !== undefined) {
          menuItems = menuItems.filter(item => item.spiceLevel === criteria.spiceLevel);
        }

        if (criteria.availableOnly) {
          menuItems = menuItems.filter(item => item.isAvailable);
        }
      }

      return ServiceResponse.success(
        menuItems.length === 0 ? "No menu items found matching criteria" : "Menu items retrieved successfully",
        menuItems,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error searching menu items: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while searching menu items.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const menuItemService = new MenuItemService();