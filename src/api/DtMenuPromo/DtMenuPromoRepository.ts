// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtMenuPromoDto, DtMenuPromoDtoSchema } from "./DtMenuPromoModel";

export class DtMenuPromoRepository {
    private readonly menuPromoTableName = 'dt_menu_promo_mepr';

    async findAll(): Promise<DtMenuPromoDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.menuPromoTableName)
                .select(`
                    *,
                    branch_menu:dt_branch_menu_brme!brme_id(*),
                    general_status:lt_general_status_gsts!mepr_status(*)
                `);

            if (error) {
                logger.error(`Error getting all menu promos: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting all menu promos: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<DtMenuPromoDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuPromoTableName)
                .select(`
                    *,
                    branch_menu:dt_branch_menu_brme!brme_id(*),
                    general_status:lt_general_status_gsts!mepr_status(*)
                `)
                .eq('mepr_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting menu promo by ID ${id}: ${error}`);
            throw error;
        }
    }

    async findByStatus(status: string): Promise<DtMenuPromoDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.menuPromoTableName)
                .select(`
                    *,
                    branch_menu:dt_branch_menu_brme!brme_id(*),
                    general_status:lt_general_status_gsts!mepr_status(*)
                `)
                .eq('mepr_status', status);

            if (error) {
                logger.error(`Error getting menu promos by status ${status}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting menu promos by status ${status}: ${error}`);
            throw error;
        }
    }

    async findByBranchMenuId(branchMenuId: string): Promise<DtMenuPromoDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.menuPromoTableName)
                .select(`
                    *,
                    branch_menu:dt_branch_menu_brme!brme_id(*),
                    general_status:lt_general_status_gsts!mepr_status(*)
                `)
                .eq('brme_id', branchMenuId);

            if (error) {
                logger.error(`Error getting menu promos by branch menu ID ${branchMenuId}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting menu promos by branch menu ID ${branchMenuId}: ${error}`);
            throw error;
        }
    }

    async create(menuPromoData: any): Promise<DtMenuPromoDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuPromoTableName)
                .insert(menuPromoData)
                .select(`
                    *,
                    branch_menu:dt_branch_menu_brme!brme_id(*),
                    general_status:lt_general_status_gsts!mepr_status(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error creating menu promo: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating menu promo: ${error}`);
            throw error;
        }
    }

    async update(id: string, menuPromoData: any): Promise<DtMenuPromoDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.menuPromoTableName)
                .update(menuPromoData)
                .eq('mepr_id', id)
                .select(`
                    *,
                    branch_menu:dt_branch_menu_brme!brme_id(*),
                    general_status:lt_general_status_gsts!mepr_status(*)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error updating menu promo: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating menu promo: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.menuPromoTableName)
                .delete()
                .eq('mepr_id', id);

            if (error) {
                logger.error(`Error deleting menu promo: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting menu promo: ${error}`);
            throw error;
        }
    }
    private transformer(data: any): DtMenuPromoDto {
        return {
            mepr_id: data.mepr_id,
            brme_id: data.brme_id,
            mepr_status: data.mepr_status,
            mepr_description: data.mepr_description,
            mepr_start_date: data.mepr_start_date,
            mepr_end_date: data.mepr_end_date,
            mepr_percentage: data.mepr_percentage,
            branch_menu: data.branch_menu,
            general_status: data.general_status,
        };
    }
}



export const MenuPromo_Repository = new DtMenuPromoRepository();