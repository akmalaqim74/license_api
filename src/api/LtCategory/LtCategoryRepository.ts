// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { LtCategoryDto, LtCategoryDtoSchema } from "./LtCategoryModel";

export class LtCategoryRepository {
    private readonly categoryTableName = 'lt_category_ctgry';

    async findById(id: string): Promise<LtCategoryDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.categoryTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting category by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): LtCategoryDto {
        return {
            ctgry_id: data.ctgry_id,
            ctgry_name_en: data.ctgry_name_en,
            ctgry_name_bm: data.ctgry_name_bm,
            ctgry_code: data.ctgry_code,
            ctgry_description: data.ctgry_description,
            ctgry_img_id: data.ctgry_img_id,
        };
    }
}



export const Category_Repository = new LtCategoryRepository();