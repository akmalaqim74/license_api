import type { Request, RequestHandler, Response } from "express";

import { userService } from "@/api/user/userService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class UserController {
  /**
   * Get all users
   */
  public getUsers: RequestHandler = async (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;
    const serviceResponse = await userService.findAll(limit, offset);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get a user by GUID
   */
  public getUser: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await userService.findById(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Create a new user (registration)
   */
  public createUser: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await userService.createUser(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update a user
   */
  public updateUser: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await userService.updateUser(guid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Delete a user
   */
  public deleteUser: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await userService.deleteUser(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Verify phone number
   */
  public verifyPhoneNumber: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const { verificationCode } = req.body;
    const serviceResponse = await userService.verifyPhoneNumber(guid, verificationCode);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Verify email
   */
  public verifyEmail: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const { verificationToken } = req.body;
    const serviceResponse = await userService.verifyEmail(guid, verificationToken);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update user preferences
   */
  public updatePreferences: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const { preferences } = req.body;
    const serviceResponse = await userService.updatePreferences(guid, preferences);
    return handleServiceResponse(serviceResponse, res);
  };
}

export const userController = new UserController();