import type { Request, Response } from "express";
import { DtPaymentTransactionDto } from "./DtPaymentTransactionModel";
import { PaymentTransaction_Service } from "./DtPaymentTransactionService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class DtPaymentTransactionController {
    public findById = async (req: Request, res: Response) => {
        const id = req.params.id as string;
        const serviceResponse = await PaymentTransaction_Service.findById(id);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const paymentTransactionController = new DtPaymentTransactionController();