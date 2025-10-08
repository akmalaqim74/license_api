// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== MODEL IMPORTS ==================
import { DtUserRoleDto, CreateDtUserRoleInput } from "./DtUserRoleModel";

export class DtUserRoleRepository {
    private readonly userRoleTableName = 'dt_user_role';

    /**
     * Find user role by ID
     */
    async findById(id: number): Promise<DtUserRoleDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userRoleTableName)
                .select('*')
                .eq('usro_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user role by ID ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Find all roles for a user
     */
    async findByUserId(userId: number): Promise<DtUserRoleDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.userRoleTableName)
                .select('*')
                .eq('usro_user_id', userId);

            if (error || !data) {
                return [];
            }

            return data.map(this.transformer);
        } catch (error) {
            logger.error(`Error getting user roles for user ${userId}: ${error}`);
            return [];
        }
    }

    /**
     * Find active roles for a user
     */
    async findActiveByUserId(userId: number): Promise<DtUserRoleDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.userRoleTableName)
                .select('*')
                .eq('usro_user_id', userId)
                .eq('usro_is_active', true);

            if (error || !data) {
                return [];
            }

            return data.map(this.transformer);
        } catch (error) {
            logger.error(`Error getting active user roles for user ${userId}: ${error}`);
            return [];
        }
    }

    /**
     * Find specific role for a user
     */
    async findByUserIdAndRole(userId: number, roleName: string): Promise<DtUserRoleDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userRoleTableName)
                .select('*')
                .eq('usro_user_id', userId)
                .eq('usro_role_name', roleName)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user role: ${error}`);
            return null;
        }
    }

    /**
     * Check if user has a specific role
     */
    async hasRole(userId: number, roleName: string): Promise<boolean> {
        try {
            const role = await this.findByUserIdAndRole(userId, roleName);
            return role !== null && role.usro_is_active;
        } catch (error) {
            logger.error(`Error checking user role: ${error}`);
            return false;
        }
    }

    /**
     * Find all user roles with optional pagination
     */
    async findAll(page: number = 1, limit: number = 10): Promise<{ data: DtUserRoleDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userRoleTableName)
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
            logger.error(`Error getting all user roles: ${error}`);
            throw error;
        }
    }

    /**
     * Create a new user role
     */
    async create(userRoleData: CreateDtUserRoleInput): Promise<DtUserRoleDto> {
        try {
            const { data, error } = await supabase
                .from(this.userRoleTableName)
                .insert([userRoleData])
                .select()
                .single();

            if (error) {
                throw error;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating user role: ${error}`);
            throw error;
        }
    }

    /**
     * Update an existing user role
     */
    async update(id: number, userRoleData: Partial<CreateDtUserRoleInput>): Promise<DtUserRoleDto | null> {
        try {
            const updateData = {
                ...userRoleData,
                usro_updated_date: new Date().toISOString(),
            };

            const { data, error } = await supabase
                .from(this.userRoleTableName)
                .update(updateData)
                .eq('usro_id', id)
                .select()
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating user role ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Activate/Deactivate a user role
     */
    async setActive(id: number, isActive: boolean): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userRoleTableName)
                .update({
                    usro_is_active: isActive,
                    usro_updated_date: new Date().toISOString(),
                })
                .eq('usro_id', id);

            if (error) {
                logger.error(`Error setting role active status ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error setting role active status: ${error}`);
            return false;
        }
    }

    /**
     * Delete a user role
     */
    async delete(id: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userRoleTableName)
                .delete()
                .eq('usro_id', id);

            if (error) {
                logger.error(`Error deleting user role ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting user role ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Delete all roles for a user
     */
    async deleteByUserId(userId: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userRoleTableName)
                .delete()
                .eq('usro_user_id', userId);

            if (error) {
                logger.error(`Error deleting user roles for user ${userId}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting user roles: ${error}`);
            throw error;
        }
    }

    private transformer(data: any): DtUserRoleDto {
        return {
            usro_id: data.usro_id,
            usro_user_id: data.usro_user_id,
            usro_role_name: data.usro_role_name,
            usro_is_active: data.usro_is_active,
            usro_created_date: new Date(data.usro_created_date),
            usro_updated_date: new Date(data.usro_updated_date),
        };
    }
}

export const UserRole_Repository = new DtUserRoleRepository();
