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

    async findAll(): Promise<LtGeneralStatusDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.generalStatusTableName)
                .select('*');

            if (error) {
                logger.error(`Error getting all general statuses: ${error}`);
                throw error;
            }

            return data?.map(this.transformer) || [];
        } catch (error) {
            logger.error(`Error getting all general statuses: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<LtGeneralStatusDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalStatusTableName)
                .select('*')
                .eq('gsts_id', id)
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

    async create(generalStatusData: any): Promise<LtGeneralStatusDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalStatusTableName)
                .insert(generalStatusData)
                .select('*')
                .single();

            if (error || !data) {
                logger.error(`Error creating general status: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating general status: ${error}`);
            throw error;
        }
    }

    async update(id: string, generalStatusData: any): Promise<LtGeneralStatusDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.generalStatusTableName)
                .update(generalStatusData)
                .eq('gsts_id', id)
                .select('*')
                .single();

            if (error || !data) {
                logger.error(`Error updating general status: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating general status: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.generalStatusTableName)
                .delete()
                .eq('gsts_id', id);

            if (error) {
                logger.error(`Error deleting general status: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting general status: ${error}`);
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