import { StatusCodes } from "http-status-codes";

import type { Status, MenuCategory } from "@/api/lookup/lookupModel";
import { lookupRepository } from "@/api/lookup/lookupRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class LookupService {
  // Status service methods
  /**
   * Get all statuses with optional filtering
   */
  async getStatuses(criteria?: {
    category?: string;
    isActive?: boolean;
  }): Promise<ServiceResponse<Status[] | null>> {
    try {
      const statuses = await lookupRepository.getStatuses(criteria);

      return ServiceResponse.success(
        "Statuses retrieved successfully",
        statuses,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving statuses: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving statuses.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get status by ID
   */
  async getStatusById(id: number): Promise<ServiceResponse<Status | null>> {
    try {
      const status = await lookupRepository.getStatusById(id);

      if (!status) {
        return ServiceResponse.failure(
          "Status not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Status retrieved successfully",
        status,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving status: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving status.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Create new status
   */
  async createStatus(statusData: {
    category: string;
    code: string;
    name: string;
    description?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<ServiceResponse<{ id: number } | null>> {
    try {
      // Check if status with same category and code already exists
      const existingStatus = await lookupRepository.getStatusByCode(statusData.category, statusData.code);
      if (existingStatus) {
        return ServiceResponse.failure(
          "Status with this category and code already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      const statusId = await lookupRepository.createStatus(statusData);

      return ServiceResponse.success(
        "Status created successfully",
        { id: statusId },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating status: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating status.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update status
   */
  async updateStatus(id: number, updateData: {
    category?: string;
    code?: string;
    name?: string;
    description?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if status exists
      const existingStatus = await lookupRepository.getStatusById(id);
      if (!existingStatus) {
        return ServiceResponse.failure(
          "Status not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // If updating category or code, check for conflicts
      if (updateData.category || updateData.code) {
        const category = updateData.category || existingStatus.category;
        const code = updateData.code || existingStatus.code;
        
        const conflictingStatus = await lookupRepository.getStatusByCode(category, code);
        if (conflictingStatus && conflictingStatus.id !== id) {
          return ServiceResponse.failure(
            "Status with this category and code already exists",
            null,
            StatusCodes.CONFLICT
          );
        }
      }

      await lookupRepository.updateStatus(id, updateData);

      return ServiceResponse.success(
        "Status updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating status: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating status.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Delete status
   */
  async deleteStatus(id: number): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if status exists
      const existingStatus = await lookupRepository.getStatusById(id);
      if (!existingStatus) {
        return ServiceResponse.failure(
          "Status not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      await lookupRepository.deleteStatus(id);

      return ServiceResponse.success(
        "Status deleted successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error deleting status: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while deleting status.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  // Menu Category service methods
  /**
   * Get all menu categories with optional filtering
   */
  async getMenuCategories(criteria?: {
    isActive?: boolean;
    isDeleted?: boolean;
  }): Promise<ServiceResponse<MenuCategory[] | null>> {
    try {
      const menuCategories = await lookupRepository.getMenuCategories(criteria);

      return ServiceResponse.success(
        "Menu categories retrieved successfully",
        menuCategories,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu categories: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu categories.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get menu category by ID
   */
  async getMenuCategoryById(id: number): Promise<ServiceResponse<MenuCategory | null>> {
    try {
      const menuCategory = await lookupRepository.getMenuCategoryById(id);

      if (!menuCategory) {
        return ServiceResponse.failure(
          "Menu category not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Menu category retrieved successfully",
        menuCategory,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu category: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu category.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Create new menu category
   */
  async createMenuCategory(categoryData: {
    name: string;
    slug: string;
    description?: string | null;
    imageUrl?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<ServiceResponse<{ id: number } | null>> {
    try {
      // Check if slug already exists
      const existingCategory = await lookupRepository.getMenuCategoryBySlug(categoryData.slug);
      if (existingCategory) {
        return ServiceResponse.failure(
          "Menu category with this slug already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      const categoryId = await lookupRepository.createMenuCategory(categoryData);

      return ServiceResponse.success(
        "Menu category created successfully",
        { id: categoryId },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating menu category: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating menu category.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update menu category
   */
  async updateMenuCategory(id: number, updateData: {
    name?: string;
    slug?: string;
    description?: string | null;
    imageUrl?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if menu category exists
      const existingCategory = await lookupRepository.getMenuCategoryById(id);
      if (!existingCategory) {
        return ServiceResponse.failure(
          "Menu category not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // If updating slug, check for conflicts
      if (updateData.slug) {
        const slugExists = await lookupRepository.menuCategorySlugExists(updateData.slug, id);
        if (slugExists) {
          return ServiceResponse.failure(
            "Menu category with this slug already exists",
            null,
            StatusCodes.CONFLICT
          );
        }
      }

      await lookupRepository.updateMenuCategory(id, updateData);

      return ServiceResponse.success(
        "Menu category updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating menu category: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating menu category.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Delete menu category (soft delete)
   */
  async deleteMenuCategory(id: number): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if menu category exists
      const existingCategory = await lookupRepository.getMenuCategoryById(id);
      if (!existingCategory) {
        return ServiceResponse.failure(
          "Menu category not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      await lookupRepository.deleteMenuCategory(id);

      return ServiceResponse.success(
        "Menu category deleted successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error deleting menu category: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while deleting menu category.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get menu category by slug (public endpoint)
   */
  async getMenuCategoryBySlug(slug: string): Promise<ServiceResponse<MenuCategory | null>> {
    try {
      const menuCategory = await lookupRepository.getMenuCategoryBySlug(slug);

      if (!menuCategory) {
        return ServiceResponse.failure(
          "Menu category not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Menu category retrieved successfully",
        menuCategory,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving menu category by slug: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving menu category.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Initialize/seed common statuses (for deployment)
   */
  async seedCommonStatuses(): Promise<ServiceResponse<{ success: boolean; seeded: number } | null>> {
    try {
      const commonStatuses = [
        // Order statuses
        { category: 'order', code: 'pending', name: 'Pending', description: 'Order has been placed and is awaiting processing', sortOrder: 1 },
        { category: 'order', code: 'confirmed', name: 'Confirmed', description: 'Order has been confirmed by the restaurant', sortOrder: 2 },
        { category: 'order', code: 'preparing', name: 'Preparing', description: 'Order is being prepared', sortOrder: 3 },
        { category: 'order', code: 'ready', name: 'Ready', description: 'Order is ready for pickup', sortOrder: 4 },
        { category: 'order', code: 'completed', name: 'Completed', description: 'Order has been completed', sortOrder: 5 },
        { category: 'order', code: 'cancelled', name: 'Cancelled', description: 'Order has been cancelled', sortOrder: 6 },
        
        // Reservation statuses
        { category: 'reservation', code: 'pending', name: 'Pending', description: 'Reservation request is pending approval', sortOrder: 1 },
        { category: 'reservation', code: 'confirmed', name: 'Confirmed', description: 'Reservation has been confirmed', sortOrder: 2 },
        { category: 'reservation', code: 'checked_in', name: 'Checked In', description: 'Customer has checked in for the reservation', sortOrder: 3 },
        { category: 'reservation', code: 'seated', name: 'Seated', description: 'Customer has been seated', sortOrder: 4 },
        { category: 'reservation', code: 'completed', name: 'Completed', description: 'Reservation has been completed', sortOrder: 5 },
        { category: 'reservation', code: 'cancelled', name: 'Cancelled', description: 'Reservation has been cancelled', sortOrder: 6 },
        { category: 'reservation', code: 'no_show', name: 'No Show', description: 'Customer did not show up for the reservation', sortOrder: 7 },
        
        // User statuses
        { category: 'user', code: 'active', name: 'Active', description: 'User account is active', sortOrder: 1 },
        { category: 'user', code: 'inactive', name: 'Inactive', description: 'User account is inactive', sortOrder: 2 },
        { category: 'user', code: 'suspended', name: 'Suspended', description: 'User account is suspended', sortOrder: 3 },
        { category: 'user', code: 'banned', name: 'Banned', description: 'User account is banned', sortOrder: 4 },
        
        // Table statuses
        { category: 'table', code: 'available', name: 'Available', description: 'Table is available for reservation', sortOrder: 1 },
        { category: 'table', code: 'occupied', name: 'Occupied', description: 'Table is currently occupied', sortOrder: 2 },
        { category: 'table', code: 'reserved', name: 'Reserved', description: 'Table is reserved', sortOrder: 3 },
        { category: 'table', code: 'out_of_order', name: 'Out of Order', description: 'Table is out of order and unavailable', sortOrder: 4 },
      ];

      // Filter out statuses that already exist
      const statusesToInsert = [];
      for (const status of commonStatuses) {
        const exists = await lookupRepository.statusExists(status.category, status.code);
        if (!exists) {
          statusesToInsert.push(status);
        }
      }

      if (statusesToInsert.length > 0) {
        await lookupRepository.bulkInsertStatuses(statusesToInsert);
      }

      return ServiceResponse.success(
        "Common statuses seeded successfully",
        { success: true, seeded: statusesToInsert.length },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error seeding common statuses: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while seeding common statuses.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const lookupService = new LookupService();