// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtBranchHourDto, DtBranchHourDtoSchema } from "./DtBranchHourModel";

export class DtBranchHourRepository {
    private readonly branchHourTableName = 'dt_branch_hour_brho';

    async findById(id: string): Promise<DtBranchHourDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchHourTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting branch hour by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): DtBranchHourDto {
        return {
            brho_id: data.brho_id,
            brho_branch_id: data.brho_branch_id,
            brho_day: data.brho_day,
            brho_open_time: data.brho_open_time,
            brho_close_time: data.brho_close_time,
        };
    }
}



export const BranchHour_Repository = new DtBranchHourRepository();