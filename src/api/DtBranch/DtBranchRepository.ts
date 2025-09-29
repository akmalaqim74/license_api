// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtBranchDto, DtBranchDtoSchema } from "./DtBranchModel";

export class DtBranchRepository {
    private readonly branchTableName = 'dt_branch';

    async findById(id: string): Promise<DtBranchDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting status by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): DtBranchDto {
        return {
            branch_id: data.branch_id,
            branch_name: data.branch_name,
            branch_address: data.branch_address,
            branch_address2: data.branch_address2,
            branch_postcode: data.branch_postcode,
            branch_img_id: data.branch_img_id,
            branch_status: data.branch_status,
        };
    }
}



export const Branch_Repository = new DtBranchRepository();