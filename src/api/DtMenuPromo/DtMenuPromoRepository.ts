// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtMenuPromoDto, DtMenuPromoDtoSchema } from "./DtMenuPromoModel";

export class DtMenuPromoRepository {
    private readonly menuPromoTableName = 'dt_menu_promo_mepr';

    async findById(id: string): Promise<DtMenuPromoDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuPromoTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting menu promo by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): DtMenuPromoDto {
        return {
            mepr_id: data.mepr_id,
            brme_id: data.brme_id,
            mepr_status: data.mepr_status,
            mepr_description: data.mepr_description,
            mepr_start_date: data.mepr_start_date,
            mepr_end_date: data.mepr_end_date,
            mepr_percentage: data.mepr_percentage,
        };
    }
}



export const MenuPromo_Repository = new DtMenuPromoRepository();