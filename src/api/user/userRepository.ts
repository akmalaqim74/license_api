import { supabase } from "@/database/supabase";
import { User } from "@/api/user/userModel";
import { DateUtils } from "@/common/utils/dateUtils";
import { logger } from "@/server";
import bcrypt from 'bcryptjs';

export class UserRepository {
    private readonly tableName = "dt_user";

    /**
     * Find a user by GUID
     */
    async findById(guid: string): Promise<User | null> {
        try {
            const { data, error } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('guid', guid)
                .eq('is_deleted', false)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return null; // Not found
                }
                throw error;
            }

            return this.mapToUser(data);
        } catch (error) {
            logger.error(`Error finding user by ID ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Find all users
     */
    async findAll(limit?: number, offset?: number): Promise<User[]> {
        try {
            let query = supabase
                .from(this.tableName)
                .select('*')
                .eq('is_deleted', false)
                .order('created_at', { ascending: false });

            if (limit) {
                query = query.limit(limit);
            }

            if (offset) {
                query = query.range(offset, offset + (limit || 50) - 1);
            }

            const { data, error } = await query;

            if (error) {
                throw error;
            }

            return data?.map(this.mapToUser) || [];
        } catch (error) {
            logger.error("Error finding all users:", error);
            throw error;
        }
    }

    /**
     * Create a new user
     */
    async create(userData: Omit<User, "guid" | "createdAt" | "updatedAt" | "isDeleted"> & { passwordHash: string }): Promise<string> {
        try {
            const userToCreate = {
                email: userData.email,
                phone_number: userData.phoneNumber,
                password_hash: userData.passwordHash,
                first_name: userData.firstName,
                last_name: userData.lastName,
                profile_picture_url: userData.profilePictureUrl || null,
                is_email_verified: userData.isEmailVerified || false,
                is_phone_verified: userData.isPhoneVerified || false,
                status_id: userData.statusId || null,
                preferences_data: userData.preferencesData || null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                is_deleted: false,
            };

            const { data, error } = await supabase
                .from(this.tableName)
                .insert(userToCreate)
                .select('guid')
                .single();

            if (error) {
                throw error;
            }

            return data.guid;
        } catch (error) {
            logger.error("Error creating user:", error);
            throw error;
        }
    }

    /**
     * Find user by email
     */
    async findByEmail(email: string): Promise<User | null> {
        try {
            const { data, error } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('email', email)
                .eq('is_deleted', false)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return null; // Not found
                }
                throw error;
            }

            return this.mapToUser(data);
        } catch (error) {
            logger.error(`Error finding user by email ${email}:`, error);
            throw error;
        }
    }

    /**
     * Find user by phone number
     */
    async findByPhoneNumber(phoneNumber: string): Promise<User | null> {
        try {
            const { data, error } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('phone_number', phoneNumber)
                .eq('is_deleted', false)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return null; // Not found
                }
                throw error;
            }

            return this.mapToUser(data);
        } catch (error) {
            logger.error(`Error finding user by phone number ${phoneNumber}:`, error);
            throw error;
        }
    }

    /**
     * Update an existing user
     */
    async update(guid: string, userData: Partial<Omit<User, "guid" | "createdAt" | "updatedAt">>): Promise<boolean> {
        try {
            const updateData: any = {
                updated_at: new Date().toISOString(),
            };

            if (userData.firstName !== undefined) updateData.first_name = userData.firstName;
            if (userData.lastName !== undefined) updateData.last_name = userData.lastName;
            if (userData.profilePictureUrl !== undefined) updateData.profile_picture_url = userData.profilePictureUrl;
            if (userData.isEmailVerified !== undefined) updateData.is_email_verified = userData.isEmailVerified;
            if (userData.isPhoneVerified !== undefined) updateData.is_phone_verified = userData.isPhoneVerified;
            if (userData.statusId !== undefined) updateData.status_id = userData.statusId;
            if (userData.preferencesData !== undefined) updateData.preferences_data = userData.preferencesData;

            const { error } = await supabase
                .from(this.tableName)
                .update(updateData)
                .eq('guid', guid)
                .eq('is_deleted', false);

            if (error) {
                throw error;
            }

            return true;
        } catch (error) {
            logger.error(`Error updating user ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Update user password
     */
    async updatePassword(guid: string, newPasswordHash: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.tableName)
                .update({
                    password_hash: newPasswordHash,
                    updated_at: new Date().toISOString(),
                })
                .eq('guid', guid)
                .eq('is_deleted', false);

            if (error) {
                throw error;
            }

            return true;
        } catch (error) {
            logger.error(`Error updating user password ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Soft delete a user
     */
    async delete(guid: string): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.tableName)
                .update({
                    is_deleted: true,
                    updated_at: new Date().toISOString(),
                })
                .eq('guid', guid);

            if (error) {
                throw error;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting user ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Verify user password
     */
    async verifyPassword(guid: string, password: string): Promise<boolean> {
        try {
            const { data, error } = await supabase
                .from(this.tableName)
                .select('password_hash')
                .eq('guid', guid)
                .eq('is_deleted', false)
                .single();

            if (error) {
                throw error;
            }

            return await bcrypt.compare(password, data.password_hash);
        } catch (error) {
            logger.error(`Error verifying password for user ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Hash password
     */
    async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, 12);
    }

    /**
     * Map database row to User object
     */
    private mapToUser(data: any): User {
        return {
            guid: data.guid,
            email: data.email,
            phoneNumber: data.phone_number,
            firstName: data.first_name,
            lastName: data.last_name,
            profilePictureUrl: data.profile_picture_url,
            isEmailVerified: data.is_email_verified,
            isPhoneVerified: data.is_phone_verified,
            statusId: data.status_id,
            preferencesData: data.preferences_data,
            createdAt: new Date(data.created_at),
            updatedAt: new Date(data.updated_at),
            isDeleted: data.is_deleted,
        };
    }
}

export const userRepository = new UserRepository();