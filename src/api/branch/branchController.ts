import type { Request, RequestHandler, Response } from "express";

import { branchService } from "@/api/branch/branchService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class BranchController {
  /**
   * Get all branches
   */
  public getBranches: RequestHandler = async (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;
    const serviceResponse = await branchService.findAll(limit, offset);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get a branch by GUID
   */
  public getBranch: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await branchService.findById(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Create a new branch
   */
  public createBranch: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await branchService.createBranch(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update a branch
   */
  public updateBranch: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await branchService.updateBranch(guid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Delete a branch
   */
  public deleteBranch: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await branchService.deleteBranch(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Find nearby branches
   */
  public getNearbyBranches: RequestHandler = async (req: Request, res: Response) => {
    const { latitude, longitude, radius, limit } = req.query as any;
    const serviceResponse = await branchService.findNearby(
      parseFloat(latitude),
      parseFloat(longitude),
      radius ? parseFloat(radius) : 10,
      limit ? parseInt(limit) : 20
    );
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Search branches
   */
  public searchBranches: RequestHandler = async (req: Request, res: Response) => {
    const {
      search,
      city,
      state,
      supportsPickup,
      supportsReservations,
      limit,
      offset
    } = req.query as any;

    const serviceResponse = await branchService.searchBranches({
      search,
      city,
      state,
      supportsPickup: supportsPickup === 'true' ? true : supportsPickup === 'false' ? false : undefined,
      supportsReservations: supportsReservations === 'true' ? true : supportsReservations === 'false' ? false : undefined,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };
}

export const branchController = new BranchController();