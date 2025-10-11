// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";
import { StringsObj } from "@/common/utils/StringsObj";


// ================== SERVICE CLASS ==================
import { CacheService, CacheOptions } from "@/common/services/cacheService";
import { DtBranchDto, DtBranchDtoSchema, CreateDtBranchSchema } from "./DtBranchModel";

export class DtBranchRepository {
    private readonly branchTableName = 'dt_branch';

    /**
     * Find a branch by ID
     */
    async findById(id: string): Promise<DtBranchDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchTableName)
                .select('*')
                .eq('branch_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting branch by ID ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Find all branches with optional pagination
     */
    async findAll(page: number = 1, limit: number = 10): Promise<{ data: DtBranchDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.branchTableName)
                .select('*', { count: 'exact' })
                .range(offset, offset + limit - 1);

            if (error) {
                throw error;
            }

            return {
                data: data ? data.map(this.transformer) : [],
                total: count || 0
            };
        } catch (error) {
            logger.error(`Error getting all branches: ${error}`);
            throw error;
        }
    }

    /**
     * Create a new branch
     */
    async create(branchData: CreateDtBranchSchema): Promise<DtBranchDto> {
        try {
            const { data, error } = await supabase
                .from(this.branchTableName)
                .insert([branchData])
                .select()
                .single();

            if (error) {
                throw error;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating branch: ${error}`);
            throw error;
        }
    }

    /**
     * Update an existing branch
     */
    async update(id: string, branchData: Partial<CreateDtBranchSchema>): Promise<DtBranchDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.branchTableName)
                .update(branchData)
                .eq('branch_id', id)
                .select()
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating branch ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Delete a branch
     */
    async delete(id: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.branchTableName)
                .delete()
                .eq('branch_id', id);

            if (error) {
                logger.error(`Error deleting branch ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting branch ${id}: ${error}`);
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
            branch_img_url: data.branch_img_url,
            branch_status: data.branch_status,
            branch_longitude: data.branch_longitude,
            branch_latitude: data.branch_latitude,
            branch_phone: data.branch_phone,
        };
    }
}



export const Branch_Repository = new DtBranchRepository();