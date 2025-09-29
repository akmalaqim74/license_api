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

    async findById(id: string): Promise<DtPaymentTransactionDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.paymentTransactionTableName)
                .select('*')
                .eq('id', id)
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
    private transformer(data: any): DtPaymentTransactionDto {
        return {
            pytr_id: data.pytr_id,
            pytr_remarks: data.pytr_remarks,
            pytr_status: data.pytr_status,
            pytr_type: data.pytr_type,
            pytr_created_date: data.pytr_created_date,
        };
    }
}



export const PaymentTransaction_Repository = new DtPaymentTransactionRepository();