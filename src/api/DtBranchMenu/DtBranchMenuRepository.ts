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

    async findAll(): Promise<DtBranchMenuDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .select(`
                    *,
                    menu:dt_menu!brme_menu_id(menu_id, menu_name, menu_description, menu_type, menu_img_url, menu_gnlk_id, menu_ctgry_id),
                    branch:dt_branch!brme_branch_id(branch_id, branch_name, branch_code, branch_address1, branch_address2, branch_postcode),
                    status:lt_general_status_gsts!brme_status(gsts_id, gsts_code, gsts_description_en, gsts_description_my, gsts_created_date),
                    menu_promos:dt_menu_promo_mepr!brme_id(
                        mepr_id,
                        mepr_percentage,
                        mepr_description,
                        mepr_start_date,
                        mepr_end_date
                    )
                `)
                .eq('menu_promos.mepr_status', 1);

            if (error) {
                logger.error(`Error getting all branch menus: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting all branch menus: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<DtBranchMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .select(`
                    *,
                    menu:dt_menu!brme_menu_id(menu_id, menu_name, menu_description, menu_type, menu_img_url, menu_gnlk_id, menu_ctgry_id),
                    branch:dt_branch!brme_branch_id(branch_id, branch_name, branch_code, branch_address1, branch_address2, branch_postcode),
                    status:lt_general_status_gsts!brme_status(gsts_id, gsts_code, gsts_description_en, gsts_description_my, gsts_created_date),
                    menu_promos:dt_menu_promo_mepr!brme_id(
                        mepr_id,
                        mepr_percentage,
                        mepr_description,
                        mepr_start_date,
                        mepr_end_date
                    )
                `)
                .eq('menu_promos.mepr_status', 1)
                .eq('brme_id', id)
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


    async findByIds(ids: string[]): Promise<DtBranchMenuDto[]> {
        try {
            if (!ids || ids.length === 0) {
                return [];
            }

            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .select(`
                    *,
                    menu:dt_menu!brme_menu_id(menu_id, menu_name, menu_description, menu_type, menu_img_url, menu_gnlk_id, menu_ctgry_id),
                    branch:dt_branch!brme_branch_id(branch_id, branch_name, branch_code, branch_address1, branch_address2, branch_postcode),
                    status:lt_general_status_gsts!brme_status(gsts_id, gsts_code, gsts_description_en, gsts_description_my, gsts_created_date),
                    menu_promos:dt_menu_promo_mepr!brme_id(
                        mepr_id,
                        mepr_percentage,
                        mepr_description,
                        mepr_start_date,
                        mepr_end_date
                    )
                `)
                .eq('menu_promos.mepr_status', 1)
                .in('brme_id', ids);

            if (error) {
                logger.error(`Error getting branch menus by IDs: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting branch menus by IDs: ${error}`);
            throw error;
        }
    }

    async findByStatus(status: number): Promise<DtBranchMenuDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .select(`
                    *,
                    menu:dt_menu!brme_menu_id(menu_id, menu_name, menu_description, menu_type, menu_img_url, menu_gnlk_id, menu_ctgry_id),
                    branch:dt_branch!brme_branch_id(branch_id, branch_name, branch_code, branch_address1, branch_address2, branch_postcode),
                    status:lt_general_status_gsts!brme_status(gsts_id, gsts_code, gsts_description_en, gsts_description_my, gsts_created_date),
                    menu_promos:dt_menu_promo_mepr!brme_id(
                        mepr_id,
                        mepr_percentage,
                        mepr_description,
                        mepr_start_date,
                        mepr_end_date
                    )
                `)
                .eq('menu_promos.mepr_status', 1)
                .eq('brme_status', status);

            if (error) {
                logger.error(`Error getting branch menus by status ${status}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting branch menus by status ${status}: ${error}`);
            throw error;
        }
    }

    async findByBranchId(branchId: string): Promise<DtBranchMenuDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .select(`
                    *,
                    menu:dt_menu!brme_menu_id(menu_id, menu_name, menu_description, menu_type, menu_img_url, menu_gnlk_id, menu_ctgry_id),
                    branch:dt_branch!brme_branch_id(branch_id, branch_name, branch_code, branch_address1, branch_address2, branch_postcode),
                    status:lt_general_status_gsts!brme_status(gsts_id, gsts_code, gsts_description_en, gsts_description_my, gsts_created_date),
                    menu_promos:dt_menu_promo_mepr!brme_id(
                        mepr_id,
                        mepr_percentage,
                        mepr_description,
                        mepr_start_date,
                        mepr_end_date
                    )
                `)
                .eq('menu_promos.mepr_status', 1)
                .eq('brme_branch_id', branchId);

            if (error) {
                logger.error(`Error getting branch menus by branch ID ${branchId}: ${error}`);
                throw error;
            }

            return (data || []).map(this.transformer);
        } catch (error) {
            logger.error(`Error getting branch menus by branch ID ${branchId}: ${error}`);
            throw error;
        }
    }

    async create(branchMenuData: any): Promise<DtBranchMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .insert(branchMenuData)
                .select(`
                    *,
                    menu:dt_menu!brme_menu_id(menu_id, menu_name, menu_description, menu_type, menu_img_url, menu_gnlk_id, menu_ctgry_id),
                    branch:dt_branch!brme_branch_id(branch_id, branch_name, branch_code, branch_address1, branch_address2, branch_postcode),
                    status:lt_general_status_gsts!brme_status(gsts_id, gsts_code, gsts_description_en, gsts_description_my, gsts_created_date)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error creating branch menu: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating branch menu: ${error}`);
            throw error;
        }
    }

    async update(id: string, branchMenuData: any): Promise<DtBranchMenuDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchMenuTableName)
                .update(branchMenuData)
                .eq('brme_id', id)
                .select(`
                    *,
                    menu:dt_menu!brme_menu_id(menu_id, menu_name, menu_description, menu_type, menu_img_url, menu_gnlk_id, menu_ctgry_id),
                    branch:dt_branch!brme_branch_id(branch_id, branch_name, branch_code, branch_address1, branch_address2, branch_postcode),
                    status:lt_general_status_gsts!brme_status(gsts_id, gsts_code, gsts_description_en, gsts_description_my, gsts_created_date)
                `)
                .single();

            if (error || !data) {
                logger.error(`Error updating branch menu: ${error}`);
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating branch menu: ${error}`);
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.branchMenuTableName)
                .delete()
                .eq('brme_id', id);

            if (error) {
                logger.error(`Error deleting branch menu: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting branch menu: ${error}`);
            throw error;
        }
    }

    private transformer(data: any): DtBranchMenuDto {
        const today = new Date().toISOString().split('T')[0];

        // Filter active promos by date and find highest discount
        // Note: Query already filters mepr_status = 1 (active only)
        let activePromo = null;
        if (data.menu_promos && Array.isArray(data.menu_promos) && data.menu_promos.length > 0) {
            const validPromos = data.menu_promos.filter((promo: any) =>
                promo.mepr_start_date <= today && promo.mepr_end_date >= today
            );

            if (validPromos.length > 0) {
                // Find promo with highest percentage
                activePromo = validPromos.reduce((highest: any, current: any) =>
                    current.mepr_percentage > highest.mepr_percentage ? current : highest
                );
            }
        }

        return {
            brme_id: data.brme_id,
            brme_menu_id: data.brme_menu_id,
            brme_branch_id: data.brme_branch_id,
            brme_status: data.brme_status,
            brme_description: data.brme_description,
            brme_remark: data.brme_remark,
            brme_price: data.brme_price,
            menu: data.menu,
            branch: data.branch,
            status: data.status,
            isPromotion: activePromo ? 1 : 0,
            promotion: activePromo ? {
                mepr_id: activePromo.mepr_id,
                mepr_percentage: activePromo.mepr_percentage,
                mepr_description: activePromo.mepr_description,
                mepr_start_date: activePromo.mepr_start_date,
                mepr_end_date: activePromo.mepr_end_date,
            } : null,
        };
    }
}



export const BranchMenu_Repository = new DtBranchMenuRepository();