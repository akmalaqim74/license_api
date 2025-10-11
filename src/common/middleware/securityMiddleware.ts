import { type Request, type Response, type NextFunction } from "express";
import { SecurityService } from "../services/security";

export const apiKeyAuth = (req: Request, res: Response, next: NextFunction) => {

    SecurityService.validateApiKey(req, res, next);
};
// export const bearerAuth = (req: Request, res: Response, next: NextFunction) => {
//     verifyToken(req, res, next);
// }