import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtPaymentTransactionDto } from "./DtPaymentTransactionModel";
import { PaymentTransaction_Repository } from "./DtPaymentTransactionRepository";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtPaymentTransactionService {
    async findAll(): Promise<ServiceResponse<DtPaymentTransactionDto[]>> {
        try {
            const paymentTransactions = await PaymentTransaction_Repository.findAll();
            return ServiceResponse.success(
                "Payment transactions retrieved successfully",
                paymentTransactions,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving payment transactions",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async findById(id: string): Promise<ServiceResponse<DtPaymentTransactionDto | null>> {
        try {
            const paymentTransaction = await PaymentTransaction_Repository.findById(id);
            if (!paymentTransaction) {
                return ServiceResponse.failure(
                    "Payment transaction not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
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

    async findByStatus(statusId: string): Promise<ServiceResponse<DtPaymentTransactionDto[]>> {
        try {
            const paymentTransactions = await PaymentTransaction_Repository.findByStatus(statusId);
            return ServiceResponse.success(
                "Payment transactions found for status",
                paymentTransactions,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding payment transactions for status",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async create(paymentTransactionData: any): Promise<ServiceResponse<DtPaymentTransactionDto | null>> {
        try {
            const paymentTransaction = await PaymentTransaction_Repository.create(paymentTransactionData);
            if (!paymentTransaction) {
                return ServiceResponse.failure(
                    "Failed to create payment transaction",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }
            return ServiceResponse.success(
                "Payment transaction created successfully",
                paymentTransaction,
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error creating payment transaction",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async update(id: string, paymentTransactionData: any): Promise<ServiceResponse<DtPaymentTransactionDto | null>> {
        try {
            const paymentTransaction = await PaymentTransaction_Repository.update(id, paymentTransactionData);
            if (!paymentTransaction) {
                return ServiceResponse.failure(
                    "Payment transaction not found or failed to update",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Payment transaction updated successfully",
                paymentTransaction,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating payment transaction",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async delete(id: string): Promise<ServiceResponse<boolean>> {
        try {
            const deleted = await PaymentTransaction_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "Payment transaction not found or failed to delete",
                    false,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "Payment transaction deleted successfully",
                true,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting payment transaction",
                false,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const PaymentTransaction_Service = new DtPaymentTransactionService();