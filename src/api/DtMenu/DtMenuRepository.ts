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

    async findAll(): Promise<DtMenuDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.menuTableName)
                .select(`
                    *,
                    general_lookup:lt_general_lookup_gnlk!menu_gnlk_id(*),
                    category:lt_category_ctgry!menu_ctgry_id(*)
                `);

            if (error) {
                logger.error(`Error getting all menus: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting all menus: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<DtMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuTableName)
                .select(`
                    *,
                    general_lookup:lt_general_lookup_gnlk!menu_gnlk_id(*),
                    category:lt_category_ctgry!menu_ctgry_id(*)
                `)
                .eq('menu_id', id)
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

    async findByCategoryId(categoryId: string): Promise<DtMenuDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.menuTableName)
                .select(`
                    *,
                    general_lookup:lt_general_lookup_gnlk!menu_gnlk_id(*),
                    category:lt_category_ctgry!menu_ctgry_id(*)
                `)
                .eq('menu_ctgry_id', categoryId);

            if (error) {
                logger.error(`Error getting menus by category ID ${categoryId}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting menus by category ID ${categoryId}: ${error}`);
            throw error;
        }
    }

    async create(menuData: any): Promise<DtMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuTableName)
                .insert(menuData)
                .select(`
                    *,
                    general_lookup:lt_general_lookup_gnlk!menu_gnlk_id(*),
                    category:lt_category_ctgry!menu_ctgry_id(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error creating menu: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating menu: ${error}`);
            throw error;
        }
    }

    async update(id: string, menuData: any): Promise<DtMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuTableName)
                .update(menuData)
                .eq('menu_id', id)
                .select(`
                    *,
                    general_lookup:lt_general_lookup_gnlk!menu_gnlk_id(*),
                    category:lt_category_ctgry!menu_ctgry_id(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error updating menu: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating menu: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.menuTableName)
                .delete()
                .eq('menu_id', id);

            if (error) {
                logger.error(`Error deleting menu: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting menu: ${error}`);
            throw error;
        }
    }

    private transformer(data: any): DtMenuDto {
        return {
            menu_id: data.menu_id,
            menu_name: data.menu_name,
            menu_gnlk_id: data.menu_gnlk_id,
            menu_type: data.menu_type,
            menu_img_url: data.menu_img_url,
            menu_description: data.menu_description,
            menu_ctgry_id: data.menu_ctgry_id,
            general_lookup: data.general_lookup,
            category: data.category,
        };
    }
}



export const Menu_Repository = new DtMenuRepository();