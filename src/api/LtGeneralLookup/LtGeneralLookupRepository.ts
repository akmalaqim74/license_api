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

    async findAll(): Promise<LtGeneralLookupDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.generalLookupTableName)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!gnlk_gsts_status(*)
                `);

            if (error) {
                logger.error(`Error getting all general lookups: ${error}`);
                throw error;
            }

            return data?.map(this.transformer) || [];
        } catch (error) {
            logger.error(`Error getting all general lookups: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<LtGeneralLookupDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalLookupTableName)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!gnlk_gsts_status(*)
                `)
                .eq('gnlk_id', id)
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

    async findByCategory(category: string): Promise<LtGeneralLookupDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.generalLookupTableName)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!gnlk_gsts_status(*)
                `)
                .eq('gnlk_category', category);

            if (error) {
                logger.error(`Error getting general lookups by category ${category}: ${error}`);
                throw error;
            }

            return data?.map(this.transformer) || [];
        } catch (error) {
            logger.error(`Error getting general lookups by category ${category}: ${error}`);
            throw error;
        }
    }

    async create(generalLookupData: any): Promise<LtGeneralLookupDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalLookupTableName)
                .insert(generalLookupData)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!gnlk_gsts_status(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error creating general lookup: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating general lookup: ${error}`);
            throw error;
        }
    }

    async update(id: string, generalLookupData: any): Promise<LtGeneralLookupDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalLookupTableName)
                .update(generalLookupData)
                .eq('gnlk_id', id)
                .select(`
                    *,
                    general_status:lt_general_status_gsts!gnlk_gsts_status(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error updating general lookup: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating general lookup: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.generalLookupTableName)
                .delete()
                .eq('gnlk_id', id);

            if (error) {
                logger.error(`Error deleting general lookup: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting general lookup: ${error}`);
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
            general_status: data.general_status,
        };
    }
}



export const GeneralLookup_Repository = new LtGeneralLookupRepository();