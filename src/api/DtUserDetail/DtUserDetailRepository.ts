// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== MODEL IMPORTS ==================
import { DtUserDetailDto, CreateDtUserDetailInput } from "./DtUserDetailModel";

export class DtUserDetailRepository {
    private readonly userDetailTableName = 'dt_user_detail';

    /**
     * Find user detail by ID
     */
    async findById(id: number): Promise<DtUserDetailDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userDetailTableName)
                .select('*')
                .eq('usde_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user detail by ID ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Find user detail by user ID
     */
    async findByUserId(userId: number): Promise<DtUserDetailDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userDetailTableName)
                .select('*')
                .eq('usde_user_id', userId)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user detail by user ID ${userId}: ${error}`);
            return null;
        }
    }

    /**
     * Find all user details with optional pagination
     */
    async findAll(page: number = 1, limit: number = 10): Promise<{ data: DtUserDetailDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userDetailTableName)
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
            logger.error(`Error getting all user details: ${error}`);
            throw error;
        }
    }

    /**
     * Create a new user detail
     */
    async create(userDetailData: CreateDtUserDetailInput): Promise<DtUserDetailDto> {
        try {
            const { data, error } = await supabase
                .from(this.userDetailTableName)
                .insert([userDetailData])
                .select()
                .single();

            if (error) {
                throw error;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating user detail: ${error}`);
            throw error;
        }
    }

    /**
     * Update an existing user detail
     */
    async update(id: number, userDetailData: Partial<CreateDtUserDetailInput>): Promise<DtUserDetailDto | null> {
        try {
            const updateData = {
                ...userDetailData,
                usde_updated_date: new Date().toISOString(),
            };

            const { data, error } = await supabase
                .from(this.userDetailTableName)
                .update(updateData)
                .eq('usde_id', id)
                .select()
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating user detail ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Update user detail by user ID
     */
    async updateByUserId(userId: number, userDetailData: Partial<CreateDtUserDetailInput>): Promise<DtUserDetailDto | null> {
        try {
            const updateData = {
                ...userDetailData,
                usde_updated_date: new Date().toISOString(),
            };

            const { data, error } = await supabase
                .from(this.userDetailTableName)
                .update(updateData)
                .eq('usde_user_id', userId)
                .select()
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating user detail for user ${userId}: ${error}`);
            throw error;
        }
    }

    /**
     * Delete a user detail
     */
    async delete(id: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userDetailTableName)
                .delete()
                .eq('usde_id', id);

            if (error) {
                logger.error(`Error deleting user detail ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting user detail ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Delete user detail by user ID
     */
    async deleteByUserId(userId: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userDetailTableName)
                .delete()
                .eq('usde_user_id', userId);

            if (error) {
                logger.error(`Error deleting user detail for user ${userId}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting user detail for user ${userId}: ${error}`);
            throw error;
        }
    }

    private transformer(data: any): DtUserDetailDto {
        return {
            usde_id: data.usde_id,
            usde_user_id: data.usde_user_id,
            usde_first_name: data.usde_first_name,
            usde_last_name: data.usde_last_name,
            usde_full_name: data.usde_full_name,
            usde_date_of_birth: data.usde_date_of_birth ? new Date(data.usde_date_of_birth) : undefined,
            usde_gender: data.usde_gender,
            usde_avatar_url: data.usde_avatar_url,
            usde_phone_verified: data.usde_phone_verified,
            usde_email_verified: data.usde_email_verified,
            usde_address: data.usde_address,
            usde_city: data.usde_city,
            usde_state: data.usde_state,
            usde_country: data.usde_country,
            usde_postal_code: data.usde_postal_code,
            usde_created_date: new Date(data.usde_created_date),
            usde_updated_date: new Date(data.usde_updated_date),
        };
    }
}

export const UserDetail_Repository = new DtUserDetailRepository();
