import { StatusCodes } from "http-status-codes";

import type { Branch, BranchWithDistance } from "@/api/branch/branchModel";
import { branchRepository } from "@/api/branch/branchRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class BranchService {
  /**
   * Create a new branch
   */
  async createBranch(branchData: Omit<Branch, "guid" | "createdAt" | "updatedAt" | "isDeleted">): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Check if branch with same code already exists
      const existingBranch = await branchRepository.findByCode(branchData.code);
      if (existingBranch) {
        return ServiceResponse.failure(
          "Branch with this code already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Create new branch
      const branchGuid = await branchRepository.create(branchData);

      return ServiceResponse.success(
        "Branch created successfully",
        { guid: branchGuid },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating branch: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating branch.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve all branches
   */
  async findAll(limit?: number, offset?: number): Promise<ServiceResponse<Branch[] | null>> {
    try {
      const branches = await branchRepository.findAll(limit, offset);

      return ServiceResponse.success(
        branches.length === 0 ? "No branches found" : "Branches retrieved successfully",
        branches,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving branches: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving branches.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve a branch by GUID
   */
  async findById(guid: string): Promise<ServiceResponse<Branch | null>> {
    try {
      const branch = await branchRepository.findById(guid);

      if (!branch) {
        return ServiceResponse.failure(
          "Branch not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Branch retrieved successfully",
        branch,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving branch: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving branch.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update a branch
   */
  async updateBranch(guid: string, branchData: Partial<Omit<Branch, "guid" | "createdAt" | "updatedAt">>): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if branch exists
      const existingBranch = await branchRepository.findById(guid);

      if (!existingBranch) {
        return ServiceResponse.failure(
          "Branch not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // If updating code, check if it already exists for another branch
      if (branchData.code && branchData.code !== existingBranch.code) {
        const branchWithCode = await branchRepository.findByCode(branchData.code);
        if (branchWithCode && branchWithCode.guid !== guid) {
          return ServiceResponse.failure(
            "Branch code already in use by another branch",
            null,
            StatusCodes.CONFLICT
          );
        }
      }

      // Update branch
      await branchRepository.update(guid, branchData);

      return ServiceResponse.success(
        "Branch updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating branch: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating branch.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Delete a branch
   */
  async deleteBranch(guid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if branch exists
      const existingBranch = await branchRepository.findById(guid);

      if (!existingBranch) {
        return ServiceResponse.failure(
          "Branch not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Soft delete branch
      await branchRepository.delete(guid);

      return ServiceResponse.success(
        "Branch deleted successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error deleting branch: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while deleting branch.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Find nearby branches
   */
  async findNearby(latitude: number, longitude: number, radius: number = 10, limit: number = 20): Promise<ServiceResponse<BranchWithDistance[] | null>> {
    try {
      const branches = await branchRepository.findNearby(latitude, longitude, radius, limit);

      return ServiceResponse.success(
        branches.length === 0 ? "No nearby branches found" : "Nearby branches retrieved successfully",
        branches,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error finding nearby branches: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while finding nearby branches.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Search branches
   */
  async searchBranches(criteria: {
    search?: string;
    city?: string;
    state?: string;
    supportsPickup?: boolean;
    supportsReservations?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<ServiceResponse<Branch[] | null>> {
    try {
      const branches = await branchRepository.search(criteria);

      return ServiceResponse.success(
        branches.length === 0 ? "No branches found matching criteria" : "Branches retrieved successfully",
        branches,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error searching branches: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while searching branches.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const branchService = new BranchService();