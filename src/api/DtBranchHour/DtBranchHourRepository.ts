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

    async findAll(): Promise<DtBranchHourDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.branchHourTableName)
                .select(`
                    *,
                    branch:dt_branch!brho_branch_id(*)
                `);

            if (error) {
                logger.error(`Error getting all branch hours: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting all branch hours: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<DtBranchHourDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchHourTableName)
                .select(`
                    *,
                    branch:dt_branch!brho_branch_id(*)
                `)
                .eq('brho_id', id)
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

    async findByBranchId(branchId: string): Promise<DtBranchHourDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.branchHourTableName)
                .select(`
                    *,
                    branch:dt_branch!brho_branch_id(*)
                `)
                .eq('brho_branch_id', branchId);

            if (error) {
                logger.error(`Error getting branch hours by branch ID ${branchId}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting branch hours by branch ID ${branchId}: ${error}`);
            throw error;
        }
    }

    async create(branchHourData: any): Promise<DtBranchHourDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchHourTableName)
                .insert(branchHourData)
                .select(`
                    *,
                    branch:dt_branch!brho_branch_id(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error creating branch hour: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating branch hour: ${error}`);
            throw error;
        }
    }

    async update(id: string, branchHourData: any): Promise<DtBranchHourDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchHourTableName)
                .update(branchHourData)
                .eq('brho_id', id)
                .select(`
                    *,
                    branch:dt_branch!brho_branch_id(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error updating branch hour: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating branch hour: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.branchHourTableName)
                .delete()
                .eq('brho_id', id);

            if (error) {
                logger.error(`Error deleting branch hour: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting branch hour: ${error}`);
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
            branch: data.branch,
        };
    }
}



export const BranchHour_Repository = new DtBranchHourRepository();