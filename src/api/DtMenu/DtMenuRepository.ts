// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtMenuDto, DtMenuDtoSchema } from "./DtMenuModel";

export class DtMenuRepository {
    private readonly menuTableName = 'dt_menu';

    async findById(id: string): Promise<DtMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuTableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting menu by ID ${id}: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): DtMenuDto {
        return {
            menu_id: data.menu_id,
            menu_name: data.menu_name,
            menu_gnlk_id: data.menu_gnlk_id,
            menu_type: data.menu_type,
            menu_img_id: data.menu_img_id,
            menu_description: data.menu_description,
            menu_ctgry_id: data.menu_ctgry_id,
        };
    }
}



export const Menu_Repository = new DtMenuRepository();