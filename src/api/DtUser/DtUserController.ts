// ================== LIBRARY IMPORTS ==================
import { handleServiceResponse } from "@/common/utils/httpHandlers";
import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";

// ================== CLASS IMPORTS ==================
import { User_Service } from "./DtUserService";
import { OAuth_Service } from "@/common/services/oauthService";
import { TemplateRenderer } from "@/common/utils/templateRenderer";

class DtUserController {
    /**
     * Register a new user
     */
    public register: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await User_Service.register(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Login user
     */
    public login: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await User_Service.login(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Guest login
     */
    public guestLogin: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await User_Service.guestLogin(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * OAuth login
     */
    public oauthLogin: RequestHandler = async (req: Request, res: Response) => {
        const serviceResponse = await User_Service.oauthLogin(req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Get user by ID
     */
    public findById: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await User_Service.findById(parseInt(id));
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Get user by GUID
     */
    public findByGuid: RequestHandler = async (req: Request, res: Response) => {
        const { guid } = req.params;
        const serviceResponse = await User_Service.findByGuid(guid);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Get all users
     */
    public findAll: RequestHandler = async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const serviceResponse = await User_Service.findAll(page, limit);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Update user
     */
    public update: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await User_Service.update(parseInt(id), req.body);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Update user password
     */
    public updatePassword: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { newPassword } = req.body;
        const serviceResponse = await User_Service.updatePassword(parseInt(id), newPassword);
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Delete user
     */
    public delete: RequestHandler = async (req: Request, res: Response) => {
        const { id } = req.params;
        const serviceResponse = await User_Service.delete(parseInt(id));
        return handleServiceResponse(serviceResponse, res);
    }

    /**
     * Initiate OAuth sign in
     */
    public initiateOAuth: RequestHandler = async (req: Request, res: Response) => {
        try {
            const { provider, redirectTo } = req.body;
            const data = await OAuth_Service.initiateOAuthSignIn(provider, redirectTo);

            return res.status(StatusCodes.OK).json({
                success: true,
                message: "OAuth URL generated",
                data: data,
            });
        } catch (error) {
            return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: "Failed to initiate OAuth",
                data: null,
            });
        }
    }

    /**
 * Handle OAuth callback - JSON response
 */
    public oauthCallback: RequestHandler = async (req: Request, res: Response) => {
        try {
            const { access_token } = req.body;
            const ipAddress = req.ip;
            const userAgent = req.headers['user-agent'];

            const result = await OAuth_Service.handleOAuthCallback(access_token, ipAddress, userAgent);

            // Return JSON response
            return res.status(StatusCodes.OK).json({
                success: true,
                message: "OAuth login successful",
                data: {
                    user: result.user,
                    token: result.token
                }
            });
        } catch (error) {
            return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error instanceof Error ? error.message : 'OAuth authentication failed',
                data: null
            });
        }
    };

    public oauthCallbackGet: RequestHandler = async (req: Request, res: Response) => {
        // Render OAuth processing template (with AJAX)
        const html = TemplateRenderer.render('oauth/oAuthProcessing.html');

        res.setHeader(
            'Content-Security-Policy',
            "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self';"
        );

        return res.send(html);
    };
    /**
     * Sign out
     */
    public signOut: RequestHandler = async (req: Request, res: Response) => {
        try {
            const userId = req.user?.user_id;
            const ipAddress = req.ip;
            const userAgent = req.headers['user-agent'];

            if (userId) {
                await OAuth_Service.signOut(userId, ipAddress, userAgent);
            }

            return res.status(StatusCodes.OK).json({
                success: true,
                message: "Signed out successfully",
                data: null,
            });
        } catch (error) {
            return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: "Sign out failed",
                data: null,
            });
        }
    }
}

export const User_Controller = new DtUserController();
