import type { Request, Response } from "express";
import { DtPaymentTransactionDto } from "./DtPaymentTransactionModel";
import { PaymentTransaction_Service } from "./DtPaymentTransactionService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtPaymentTransactionController {
    public findAll = async (req: Request, res: Response) => {
        const serviceResponse = await PaymentTransaction_Service.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await PaymentTransaction_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };

    public findByStatus = async (req: Request, res: Response) => {
        const statusId = req.params.statusId as string;
        const serviceResponse = await PaymentTransaction_Service.findByStatus(statusId);
        return handleServiceResponse(serviceResponse, res);
    };

    public create = async (req: Request, res: Response) => {
        const paymentTransactionData = req.body;
        const serviceResponse = await PaymentTransaction_Service.create(paymentTransactionData);
        return handleServiceResponse(serviceResponse, res);
    };

    public update = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const paymentTransactionData = req.body;
        const serviceResponse = await PaymentTransaction_Service.update(id, paymentTransactionData);
        return handleServiceResponse(serviceResponse, res);
    };

    public delete = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await PaymentTransaction_Service.delete(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const paymentTransactionController = new DtPaymentTransactionController();