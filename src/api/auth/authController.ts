import type { Request, RequestHandler, Response } from "express";

import { authService } from "@/api/auth/authService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class AuthController {
  /**
   * Register a new user
   */
  public register: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await authService.register(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Login user
   */
  public login: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await authService.login(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Refresh access token
   */
  public refreshToken: RequestHandler = async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const serviceResponse = await authService.refreshToken(refreshToken);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Create guest user session
   */
  public createGuestUser: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await authService.createGuestUser(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Send phone verification code
   */
  public sendPhoneVerification: RequestHandler = async (req: Request, res: Response) => {
    const { phoneNumber } = req.body;
    const serviceResponse = await authService.sendPhoneVerification(phoneNumber);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Verify phone code
   */
  public verifyPhoneCode: RequestHandler = async (req: Request, res: Response) => {
    const { phoneNumber, verificationCode } = req.body;
    const serviceResponse = await authService.verifyPhoneCode(phoneNumber, verificationCode);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Forgot password - send reset token
   */
  public forgotPassword: RequestHandler = async (req: Request, res: Response) => {
    const { email } = req.body;
    const serviceResponse = await authService.forgotPassword(email);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Reset password with token
   */
  public resetPassword: RequestHandler = async (req: Request, res: Response) => {
    const { token, password } = req.body;
    const serviceResponse = await authService.resetPassword(token, password);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Change password for authenticated user
   */
  public changePassword: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.user?.guid; // Assuming auth middleware sets req.user
    const { currentPassword, newPassword } = req.body;

    if (!userGuid) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const serviceResponse = await authService.changePassword(userGuid, currentPassword, newPassword);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Logout user
   */
  public logout: RequestHandler = async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const serviceResponse = await authService.logout(refreshToken);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Verify access token
   */
  public verifyToken: RequestHandler = async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1]; // Bearer <token>

    if (!token) {
      return res.status(401).json({ success: false, message: "Access token required" });
    }

    const serviceResponse = await authService.verifyToken(token);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Verify guest token
   */
  public verifyGuestToken: RequestHandler = async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1]; // Guest <token>

    if (!token) {
      return res.status(401).json({ success: false, message: "Guest token required" });
    }

    const serviceResponse = await authService.verifyGuestToken(token);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get current user info (protected route)
   */
  public getCurrentUser: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.user?.guid;

    if (!userGuid) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    // The user info is already available in req.user from auth middleware
    return res.json({
      success: true,
      message: "User information retrieved successfully",
      data: { user: req.user }
    });
  };
}

export const authController = new AuthController();