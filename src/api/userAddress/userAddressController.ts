import type { Request, RequestHandler, Response } from "express";

import { userAddressService } from "@/api/userAddress/userAddressService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class UserAddressController {
  /**
   * Create a new user address
   */
  public createUserAddress: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const serviceResponse = await userAddressService.createUserAddress(userGuid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get all addresses for a user
   */
  public getUserAddresses: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const { isDeleted } = req.query as any;

    const serviceResponse = await userAddressService.getUserAddresses(
      userGuid,
      isDeleted === true || isDeleted === 'true'
    );
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get a specific address for a user
   */
  public getUserAddress: RequestHandler = async (req: Request, res: Response) => {
    const { userGuid, guid } = req.params;
    const serviceResponse = await userAddressService.getUserAddress(userGuid, guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get user's default address
   */
  public getUserDefaultAddress: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const serviceResponse = await userAddressService.getUserDefaultAddress(userGuid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update user address
   */
  public updateUserAddress: RequestHandler = async (req: Request, res: Response) => {
    const { userGuid, guid } = req.params;
    const serviceResponse = await userAddressService.updateUserAddress(userGuid, guid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Set address as default
   */
  public setDefaultAddress: RequestHandler = async (req: Request, res: Response) => {
    const { userGuid, guid } = req.params;
    const serviceResponse = await userAddressService.setDefaultAddress(userGuid, guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Delete user address
   */
  public deleteUserAddress: RequestHandler = async (req: Request, res: Response) => {
    const { userGuid, guid } = req.params;
    const serviceResponse = await userAddressService.deleteUserAddress(userGuid, guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Geocode address (convert address to coordinates)
   */
  public geocodeAddress: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await userAddressService.geocodeAddress(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Reverse geocode (convert coordinates to address)
   */
  public reverseGeocode: RequestHandler = async (req: Request, res: Response) => {
    const { latitude, longitude } = req.query as any;

    const serviceResponse = await userAddressService.reverseGeocode(
      parseFloat(latitude),
      parseFloat(longitude)
    );
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Find addresses within delivery radius
   */
  public findAddressesWithinRadius: RequestHandler = async (req: Request, res: Response) => {
    const { latitude, longitude, radius } = req.query as any;

    const serviceResponse = await userAddressService.findAddressesWithinRadius(
      parseFloat(latitude),
      parseFloat(longitude),
      parseFloat(radius || '10') // Default 10km radius
    );
    return handleServiceResponse(serviceResponse, res);
  };
}

export const userAddressController = new UserAddressController();