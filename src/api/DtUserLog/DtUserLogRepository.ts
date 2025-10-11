// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== MODEL IMPORTS ==================
import { DtUserLogDto, CreateDtUserLogInput } from "./DtUserLogModel";

export class DtUserLogRepository {
    private readonly userLogTableName = 'dt_user_log';

    /**
     * Find user log by ID
     */
    async findById(id: number): Promise<DtUserLogDto | null> {
        try {
            const { data, error } = await supabase
                .from(this.userLogTableName)
                .select('*')
                .eq('uslo_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error getting user log by ID ${id}: ${error}`);
            throw error;
        }
    }

    /**
     * Find all logs for a user
     */
    async findByUserId(userId: number, page: number = 1, limit: number = 50): Promise<{ data: DtUserLogDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userLogTableName)
                .select('*', { count: 'exact' })
                .eq('uslo_user_id', userId)
                .order('uslo_created_date', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) {
                throw error;
            }

            return {
                data: data ? data.map(this.transformer) : [],
                total: count || 0
            };
        } catch (error) {
            logger.error(`Error getting user logs for user ${userId}: ${error}`);
            throw error;
        }
    }

    /**
     * Find logs by action
     */
    async findByAction(action: string, page: number = 1, limit: number = 50): Promise<{ data: DtUserLogDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userLogTableName)
                .select('*', { count: 'exact' })
                .eq('uslo_action', action)
                .order('uslo_created_date', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) {
                throw error;
            }

            return {
                data: data ? data.map(this.transformer) : [],
                total: count || 0
            };
        } catch (error) {
            logger.error(`Error getting logs by action ${action}: ${error}`);
            throw error;
        }
    }

    /**
     * Find logs by user and action
     */
    async findByUserIdAndAction(userId: number, action: string, page: number = 1, limit: number = 50): Promise<{ data: DtUserLogDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userLogTableName)
                .select('*', { count: 'exact' })
                .eq('uslo_user_id', userId)
                .eq('uslo_action', action)
                .order('uslo_created_date', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) {
                throw error;
            }

            return {
                data: data ? data.map(this.transformer) : [],
                total: count || 0
            };
        } catch (error) {
            logger.error(`Error getting logs for user ${userId} and action ${action}: ${error}`);
            throw error;
        }
    }

    /**
     * Find recent logs
     */
    async findRecent(limit: number = 100): Promise<DtUserLogDto[]> {
        try {
            const { data, error } = await supabase
                .from(this.userLogTableName)
                .select('*')
                .order('uslo_created_date', { ascending: false })
                .limit(limit);

            if (error || !data) {
                return [];
            }

            return data.map(this.transformer);
        } catch (error) {
            logger.error(`Error getting recent logs: ${error}`);
            return [];
        }
    }

    /**
     * Find logs within date range
     */
    async findByDateRange(startDate: Date, endDate: Date, page: number = 1, limit: number = 50): Promise<{ data: DtUserLogDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userLogTableName)
                .select('*', { count: 'exact' })
                .gte('uslo_created_date', startDate.toISOString())
                .lte('uslo_created_date', endDate.toISOString())
                .order('uslo_created_date', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) {
                throw error;
            }

            return {
                data: data ? data.map(this.transformer) : [],
                total: count || 0
            };
        } catch (error) {
            logger.error(`Error getting logs by date range: ${error}`);
            throw error;
        }
    }

    /**
     * Find all user logs with optional pagination
     */
    async findAll(page: number = 1, limit: number = 50): Promise<{ data: DtUserLogDto[], total: number }> {
        try {
            const offset = (page - 1) * limit;

            const { data, error, count } = await supabase
                .from(this.userLogTableName)
                .select('*', { count: 'exact' })
                .order('uslo_created_date', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) {
                throw error;
            }

            return {
                data: data ? data.map(this.transformer) : [],
                total: count || 0
            };
        } catch (error) {
            logger.error(`Error getting all user logs: ${error}`);
            throw error;
        }
    }

    /**
     * Create a new user log
     */
    async create(userLogData: CreateDtUserLogInput): Promise<DtUserLogDto> {
        try {
            const { data, error } = await supabase
                .from(this.userLogTableName)
                .insert([userLogData])
                .select()
                .single();

            if (error) {
                throw error;
            }

            return this.transformer(data);
        } catch (error) {
            logger.error(`Error creating user log: ${error}`);
            throw error;
        }
    }

    /**
     * Log user action with IP and User Agent
     */
    async logAction(
        userId: number | undefined,
        action: string,
        ipAddress?: string,
        userAgent?: string,
        metadata?: Record<string, any>
    ): Promise<DtUserLogDto | null> {
        try {
            const logData: CreateDtUserLogInput = {
                uslo_user_id: userId,
                uslo_action: action,
                uslo_ip_address: ipAddress,
                uslo_user_agent: userAgent,
                uslo_metadata: metadata,
            };

            return await this.create(logData);
        } catch (error) {
            logger.error(`Error logging user action: ${error}`);
            return null;
        }
    }

    /**
     * Delete old logs (cleanup)
     */
    async deleteOlderThan(days: number): Promise<number> {
        try {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - days);

            const { data, error } = await supabase
                .from(this.userLogTableName)
                .delete()
                .lt('uslo_created_date', cutoffDate.toISOString())
                .select();

            if (error) {
                logger.error(`Error deleting old logs: ${error}`);
                return 0;
            }

            return data?.length || 0;
        } catch (error) {
            logger.error(`Error deleting old logs: ${error}`);
            return 0;
        }
    }

    /**
     * Delete logs for a user
     */
    async deleteByUserId(userId: number): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.userLogTableName)
                .delete()
                .eq('uslo_user_id', userId);

            if (error) {
                logger.error(`Error deleting logs for user ${userId}: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error deleting user logs: ${error}`);
            return false;
        }
    }

    private transformer(data: any): DtUserLogDto {
        return {
            uslo_id: data.uslo_id,
            uslo_user_id: data.uslo_user_id,
            uslo_action: data.uslo_action,
            uslo_ip_address: data.uslo_ip_address,
            uslo_user_agent: data.uslo_user_agent,
            uslo_metadata: data.uslo_metadata,
            uslo_created_date: new Date(data.uslo_created_date),
        };
    }
}

export const UserLog_Repository = new DtUserLogRepository();
