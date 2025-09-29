import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtPaymentTransactionDto } from "./DtPaymentTransactionModel";
import { PaymentTransaction_Repository } from "./DtPaymentTransactionRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtPaymentTransactionService {
    async findById(id: string): Promise<ServiceResponse<DtPaymentTransactionDto | null>> {
        try {
            const paymentTransaction = await PaymentTransaction_Repository.findById(id);
            return ServiceResponse.success(
                "Payment transaction found",
                paymentTransaction,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding payment transaction",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const PaymentTransaction_Service = new DtPaymentTransactionService();