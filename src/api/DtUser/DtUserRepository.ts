// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";
import bcrypt from "bcryptjs";

// ================== UTILS IMPORTS ==================
import { DateUtils } from "@/common/utils/dateUtils";

// ================== MODEL IMPORTS ==================
import { DtUserDto, CreateDtUserInput, OAuthLoginInput, GuestLoginInput } from "./DtUserModel";

export class DtUserRepository {
    private readonly userTableName = 'dt_user';
    private readonly saltRounds = 10;

    /**
     * Find a user by ID
     */
    async findById(id: number): Promise<DtUserDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userTableName)
                .select('*')
                .eq('user_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user by ID ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Find a user by GUID
     */
    async findByGuid(guid: string): Promise<DtUserDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userTableName)
                .select('*')
                .eq('user_guid', guid)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user by GUID ${guid}: ${error}`);
            throw error;
        }
    }

    /**
     * Find a user by email
     */
    async findByEmail(email: string): Promise<DtUserDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userTableName)
                .select('*')
                .eq('user_email', email)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user by email: ${error}`);
            return null;
        }
    }

    /**
     * Find a user by mobile
     */
    async findByMobile(mobile: string): Promise<DtUserDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userTableName)
                .select('*')
                .eq('user_mobile', mobile)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user by mobile: ${error}`);
            return null;
        }
    }

    /**
     * Find a user by email or mobile
     */
    async findByEmailOrMobile(identifier: string): Promise<any | null> {
        try {
            const { data, error } = await supabase
                .from(this.userTableName)
                .select('*')
                .or(`user_email.eq.${identifier},user_mobile.eq.${identifier}`)
                .single();

            if (error || !data) {
                return null;
            }

            return data; // Return raw data with password for authentication
        } catch (error) {
            logger.error(`Error getting user by identifier: ${error}`);
            return null;
        }
    }

    /**
     * Find a user by OAuth provider and ID
     */
    async findByOAuth(provider: string, oauthId: string): Promise<DtUserDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userTableName)
                .select('*')
                .eq('user_oauth_provider', provider)
                .eq('user_oauth_id', oauthId)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user by OAuth: ${error}`);
            return null;
        }
    }

    /**
     * Find all users with optional pagination
     */
    async findAll(page: number = 1, limit: number = 10): Promise<{ data: DtUserDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userTableName)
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
            logger.error(`Error getting all users: ${error}`);
            throw error;
        }
    }

    /**
     * Create a new user
     */
    async create(userData: CreateDtUserInput): Promise<DtUserDto> {
        try {
            const { data, error } = await supabase
                .from(this.userTableName)
                .insert([userData])
                .select()
                .single();

            if (error) {
                throw error;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating user: ${error}`);
            throw error;
        }
    }

    /**
     * Create a user with hashed password
     */
    async createWithPassword(email: string | undefined, mobile: string | undefined, password: string): Promise<DtUserDto> {
        try {
            const hashedPassword = await bcrypt.hash(password, this.saltRounds);

            const userData: CreateDtUserInput = {
                user_email: email,
                user_mobile: mobile,
                user_hash_password: hashedPassword,
                user_is_guest: false,
                user_gsts_status: 1,
            };

            return await this.create(userData);
        } catch (error) {
            logger.error(`Error creating user with password: ${error}`);
            throw error;
        }
    }

    /**
     * Create or update guest user
     */
    async createOrUpdateGuest(guestData: GuestLoginInput): Promise<DtUserDto> {
        try {
            // Check if guest user already exists
            let existingUser = null;
            if (guestData.user_email) {
                existingUser = await this.findByEmail(guestData.user_email);
            } else if (guestData.user_mobile) {
                existingUser = await this.findByMobile(guestData.user_mobile);
            }

            if (existingUser && existingUser.user_is_guest) {
                // Update last login
                const updated = await this.update(existingUser.user_id, {
                    user_last_login: new Date().toISOString(),
                });
                return updated!;
            }

            // Create new guest user
            const userData: CreateDtUserInput = {
                user_email: guestData.user_email,
                user_mobile: guestData.user_mobile,
                user_is_guest: true,
                user_gsts_status: 1,
            };

            return await this.create(userData);
        } catch (error) {
            logger.error(`Error creating/updating guest user: ${error}`);
            throw error;
        }
    }

    /**
     * Create or update OAuth user
     */
    async createOrUpdateOAuth(oauthData: OAuthLoginInput): Promise<DtUserDto> {
        try {
            // Check if OAuth user already exists
            const existingUser = await this.findByOAuth(oauthData.user_oauth_provider, oauthData.user_oauth_id);

            if (existingUser) {
                // Update last login and sync email/mobile if provided
                const updated = await this.update(existingUser.user_id, {
                    user_last_login: new Date().toISOString(),
                    user_email: oauthData.user_email || existingUser.user_email,
                    user_mobile: oauthData.user_mobile || existingUser.user_mobile,
                });
                return updated!;
            }

            // Create new OAuth user
            const userData: CreateDtUserInput = {
                user_email: oauthData.user_email,
                user_mobile: oauthData.user_mobile,
                user_oauth_provider: oauthData.user_oauth_provider,
                user_oauth_id: oauthData.user_oauth_id,
                user_is_guest: false,
                user_gsts_status: 1,
            };

            return await this.create(userData);
        } catch (error) {
            logger.error(`Error creating/updating OAuth user: ${error}`);
            throw error;
        }
    }

    /**
     * Verify user password
     */
    async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
        try {
            return await bcrypt.compare(password, hashedPassword);
        } catch (error) {
            logger.error(`Error verifying password: ${error}`);
            return false;
        }
    }

    /**
     * Update an existing user
     */
    async update(id: number, userData: Partial<CreateDtUserInput>): Promise<DtUserDto | null> {
        try {
            const updateData = {
                ...userData,
                user_updated_date: new Date().toISOString(),
            };

            const { data, error } = await supabase
                .from(this.userTableName)
                .update(updateData)
                .eq('user_id', id)
                .select()
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error updating user ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Update user password
     */
    async updatePassword(id: number, newPassword: string): Promise<boolean> {
        try {
            const hashedPassword = await bcrypt.hash(newPassword, this.saltRounds);

            const { error } = await supabase
                .from(this.userTableName)
                .update({
                    user_hash_password: hashedPassword,
                    user_updated_date: new Date().toISOString(),
                })
                .eq('user_id', id);

            if (error) {
                logger.error(`Error updating password for user ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error updating password: ${error}`);
            return false;
        }
    }

    /**
     * Update last login timestamp
     */
    async updateLastLogin(id: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userTableName)
                .update({
                    user_last_login: new Date().toISOString(),
                })
                .eq('user_id', id);

            if (error) {
                logger.error(`Error updating last login for user ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error updating last login: ${error}`);
            return false;
        }
    }

    /**
     * Delete a user (soft delete by setting status to 0)
     */
    async delete(id: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userTableName)
                .update({ user_gsts_status: 0 })
                .eq('user_id', id);

            if (error) {
                logger.error(`Error deleting user ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting user ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Permanently delete a user
     */
    async permanentDelete(id: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userTableName)
                .delete()
                .eq('user_id', id);

            if (error) {
                logger.error(`Error permanently deleting user ${id}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error permanently deleting user ${id}: ${error}`);
            throw error;
        }
    }

    private transformer(data: any): DtUserDto {
        return {
            user_id: data.user_id,
            user_guid: data.user_guid,
            user_mobile: data.user_mobile,
            user_email: data.user_email,
            user_oauth_provider: data.user_oauth_provider,
            user_oauth_id: data.user_oauth_id,
            user_is_guest: data.user_is_guest,
            user_gsts_status: data.user_gsts_status,
            user_created_date: new Date(data.user_created_date),
            user_updated_date: new Date(data.user_updated_date),
            user_last_login: data.user_last_login ? new Date(data.user_last_login) : undefined,
        };
    }
}

export const User_Repository = new DtUserRepository();
