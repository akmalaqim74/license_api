// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtOrderDto, DtOrderDtoSchema } from "./DtOrderModel";

export class DtOrderRepository {
    private readonly orderTableName = 'dt_order_odr';

    async findById(id: string): Promise<DtOrderDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.orderTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting order by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): DtOrderDto {
        return {
            odr_id: data.odr_id,
            odr_user_guid: data.odr_user_guid,
            odr_type: data.odr_type,
            odr_created_date: data.odr_created_date,
            odr_total_amount: data.odr_total_amount,
            odr_tax: data.odr_tax,
            odr_final_amount: data.odr_final_amount,
            odr_mepr_id: data.odr_mepr_id,
            odr_discount_amount: data.odr_discount_amount,
            odr_branch_id: data.odr_branch_id,
            odr_remark: data.odr_remark,
            odr_gsts_status: data.odr_gsts_status,
            odr_pytr_id: data.odr_pytr_id,
        };
    }
}



export const Order_Repository = new DtOrderRepository();