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

    async findAll(): Promise<LtCategoryDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.categoryTableName)
                .select('*');

            if (error) {
                logger.error(`Error getting all categories: ${error}`);
                throw error;
            }

            return data?.map(this.transformer) || [];
        } catch (error) {
            logger.error(`Error getting all categories: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<LtCategoryDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.categoryTableName)
                .select('*')
                .eq('ctgry_id', id)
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

    async create(categoryData: any): Promise<LtCategoryDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.categoryTableName)
                .insert(categoryData)
                .select('*')
                .single();

            if (error || !data) {
                logger.error(`Error creating category: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating category: ${error}`);
            throw error;
        }
    }

    async update(id: string, categoryData: any): Promise<LtCategoryDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.categoryTableName)
                .update(categoryData)
                .eq('ctgry_id', id)
                .select('*')
                .single();

            if (error || !data) {
                logger.error(`Error updating category: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating category: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.categoryTableName)
                .delete()
                .eq('ctgry_id', id);

            if (error) {
                logger.error(`Error deleting category: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting category: ${error}`);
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