// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { LtGeneralStatusDto, LtGeneralStatusDtoSchema } from "./LtGeneralStatusModel";

export class LtGeneralStatusRepository {
    private readonly generalStatusTableName = 'lt_general_status_gsts';

    async findById(id: string): Promise<LtGeneralStatusDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalStatusTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting general status by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): LtGeneralStatusDto {
        return {
            gsts_id: data.gsts_id,
            gsts_description_en: data.gsts_description_en,
            gsts_description_my: data.gsts_description_my,
            gsts_code: data.gsts_code,
            gsts_created_date: data.gsts_created_date,
        };
    }
}



export const GeneralStatus_Repository = new LtGeneralStatusRepository();