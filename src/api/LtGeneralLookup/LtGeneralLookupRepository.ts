// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { LtGeneralLookupDto, LtGeneralLookupDtoSchema } from "./LtGeneralLookupModel";

export class LtGeneralLookupRepository {
    private readonly generalLookupTableName = 'lt_general_lookup_gnlk';

    async findById(id: string): Promise<LtGeneralLookupDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalLookupTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting general lookup by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): LtGeneralLookupDto {
        return {
            gnlk_id: data.gnlk_id,
            gnlk_category: data.gnlk_category,
            gnlk_code: data.gnlk_code,
            gnlk_label_en: data.gnlk_label_en,
            gnlk_label_my: data.gnlk_label_my,
            gnlk_gsts_status: data.gnlk_gsts_status,
        };
    }
}



export const GeneralLookup_Repository = new LtGeneralLookupRepository();