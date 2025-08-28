import { type Request, type Response, type NextFunction } from "express";
import { StatusCodes } from "http-status-codes";
import { env } from "@/common/utils/envConfig";
import { ServiceResponse } from "@/common/models/serviceResponse";


export class SecurityService {
    private static readonly API_KEYS = new Set([env.API_KEY]);

    static validateApiKey(req: Request, res: Response, next: NextFunction) {
        try {
            const apiKey = req.header("X-API-KEY");
            console.log("Header: ", apiKey + "\nenv: ", env.API_KEY);

            if (!apiKey || !this.API_KEYS.has(apiKey)) {
                throw ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED);
            }

            next();
        } catch (error) {
            next(error);
        }
    }
}