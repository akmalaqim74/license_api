import type { Request, Response } from "express";
import { License_Service } from "./LicenseService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";
import { CreateLicenseInput, RenewLicenseInput, UpdateExtrasInput } from "./LicenseModel";

class LicenseController {
    public register = async (req: Request, res: Response) => {
        const input: CreateLicenseInput = req.body;
        const file = req.file; // From multer middleware
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers['user-agent'];

        const serviceResponse = await License_Service.register(input, file, ipAddress, userAgent);
        return handleServiceResponse(serviceResponse, res);
    };

    public renew = async (req: Request, res: Response) => {
        const licenseNumber = req.params.licenseNumber as string;
        const input: RenewLicenseInput = req.body;
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers['user-agent'];

        const serviceResponse = await License_Service.renew(licenseNumber, input, ipAddress, userAgent);
        return handleServiceResponse(serviceResponse, res);
    };

    public updateExtras = async (req: Request, res: Response) => {
        const licenseNumber = req.params.licenseNumber as string;
        const input: UpdateExtrasInput = req.body;
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers['user-agent'];

        const serviceResponse = await License_Service.updateExtras(licenseNumber, input, ipAddress, userAgent);
        return handleServiceResponse(serviceResponse, res);
    };

    public getByLicenseNumber = async (req: Request, res: Response) => {
        const licenseNumber = req.params.licenseNumber as string;
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers['user-agent'];

        const serviceResponse = await License_Service.getByLicenseNumber(licenseNumber, true, ipAddress, userAgent);
        return handleServiceResponse(serviceResponse, res);
    };

    public getStates = async (req: Request, res: Response) => {
        const serviceResponse = await License_Service.getStates();
        return handleServiceResponse(serviceResponse, res);
    };

    public getPhases = async (req: Request, res: Response) => {
        const serviceResponse = await License_Service.getPhases();
        return handleServiceResponse(serviceResponse, res);
    };
}

export const licenseController = new LicenseController();
