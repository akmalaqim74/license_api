// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtBranchMenuDto, DtBranchMenuDtoSchema } from "./DtBranchMenuModel";

export class DtBranchMenuRepository {
    private readonly branchMenuTableName = 'dt_branch_menu_brme';

    async findById(id: string): Promise<DtBranchMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting branch menu by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): DtBranchMenuDto {
        return {
            brme_id: data.brme_id,
            brme_menu_id: data.brme_menu_id,
            brme_branch_id: data.brme_branch_id,
            brme_status: data.brme_status,
            brme_description: data.brme_description,
            brme_remark: data.brme_remark,
            brme_price: data.brme_price,
        };
    }
}



export const BranchMenu_Repository = new DtBranchMenuRepository();