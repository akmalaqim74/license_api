// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtPaymentTransactionDto, DtPaymentTransactionDtoSchema } from "./DtPaymentTransactionModel";

export class DtPaymentTransactionRepository {
    private readonly paymentTransactionTableName = 'dt_payment_transaction_pytr';

    async findAll(): Promise<DtPaymentTransactionDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.paymentTransactionTableName)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!pytr_status(*)
                `);

            if (error) {
                logger.error(`Error getting all payment transactions: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting all payment transactions: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<DtPaymentTransactionDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.paymentTransactionTableName)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!pytr_status(*)
                `)
                .eq('pytr_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting payment transaction by ID ${id}: ${error}`);
            throw error;
        }
    }

    async findByStatus(statusId: string): Promise<DtPaymentTransactionDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.paymentTransactionTableName)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!pytr_status(*)
                `)
                .eq('pytr_status', statusId);

            if (error) {
                logger.error(`Error getting payment transactions by status ${statusId}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting payment transactions by status ${statusId}: ${error}`);
            throw error;
        }
    }

    async create(paymentTransactionData: any): Promise<DtPaymentTransactionDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.paymentTransactionTableName)
                .insert(paymentTransactionData)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!pytr_status(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error creating payment transaction: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating payment transaction: ${error}`);
            throw error;
        }
    }

    async update(id: string, paymentTransactionData: any): Promise<DtPaymentTransactionDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.paymentTransactionTableName)
                .update(paymentTransactionData)
                .eq('pytr_id', id)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!pytr_status(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error updating payment transaction: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating payment transaction: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.paymentTransactionTableName)
                .delete()
                .eq('pytr_id', id);

            if (error) {
                logger.error(`Error deleting payment transaction: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting payment transaction: ${error}`);
            throw error;
        }
    }

    private transformer(data: any): DtPaymentTransactionDto {
        return {
            pytr_id: data.pytr_id,
            pytr_remarks: data.pytr_remarks,
            pytr_status: data.pytr_status,
            pytr_type: data.pytr_type,
            pytr_created_date: data.pytr_created_date,
            general_status: data.general_status,
        };
    }
}



export const PaymentTransaction_Repository = new DtPaymentTransactionRepository();