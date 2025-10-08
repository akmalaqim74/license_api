// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== TYPES ==================
export type RunningNumberEntity = 'ORDER' | 'INVOICE' | 'RECEIPT';

export interface GetNextNumberParams {
    entityType: RunningNumberEntity;
    branchId: number;
    prefix?: string; // Optional, defaults to 'MA'
    date?: string;   // Optional, defaults to today (YYYY-MM-DD)
}

export interface RunningNumberDto {
    runo_id: number;
    runo_entity_type: string;
    runo_branch_id: number;
    runo_prefix: string;
    runo_date: string;
    runo_last_number: number;
    runo_remark?: string;
    runo_created_date: string;
    runo_updated_date: string;
}

export class DtRunningNumberRepository {
    private readonly tableName = 'dt_running_no_runo';
    private readonly defaultPrefix = 'MA';
    private readonly numberPadding = 4; // 4 digits: 0001-9999

    /**
     * Get next running number and increment counter
     * Format: MA-0001, MA-0002, etc.
     */
    async getNextRunningNumber(params: GetNextNumberParams): Promise<string | null> {
        try {
            const prefix = params.prefix || this.defaultPrefix;
            const date = params.date || new Date().toISOString().split('T')[0]; // YYYY-MM-DD

            // Try to get existing record for today
            const { data: existing, error: fetchError } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('runo_entity_type', params.entityType)
                .eq('runo_branch_id', params.branchId)
                .eq('runo_date', date)
                .single();

            if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 = not found
                logger.error(`Error fetching running number: ${fetchError}`);
                return null;
            }

            let nextNumber: number;

            if (!existing) {
                // Create new record for today
                const { data: newRecord, error: insertError } = await supabase
                    .from(this.tableName)
                    .insert({
                        runo_entity_type: params.entityType,
                        runo_branch_id: params.branchId,
                        runo_prefix: prefix,
                        runo_date: date,
                        runo_last_number: 1,
                        runo_remark: 'Auto-created on first use'
                    })
                    .select()
                    .single();

                if (insertError || !newRecord) {
                    logger.error(`Error creating running number: ${insertError}`);
                    return null;
                }

                nextNumber = 1;
            } else {
                // Increment existing record
                nextNumber = existing.runo_last_number + 1;

                const { error: updateError } = await supabase
                    .from(this.tableName)
                    .update({
                        runo_last_number: nextNumber,
                        runo_updated_date: new Date().toISOString()
                    })
                    .eq('runo_id', existing.runo_id);

                if (updateError) {
                    logger.error(`Error updating running number: ${updateError}`);
                    return null;
                }
            }

            // Format: MA-0001
            const formattedNumber = `${prefix}-${this.padNumber(nextNumber)}`;
            return formattedNumber;

        } catch (error) {
            logger.error(`Error generating running number: ${error}`);
            return null;
        }
    }

    /**
     * Get current running number info without incrementing
     */
    async getCurrentRunningNumber(
        entityType: RunningNumberEntity,
        branchId: number,
        date?: string
    ): Promise<RunningNumberDto | null> {
        try {
            const targetDate = date || new Date().toISOString().split('T')[0];

            const { data, error } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('runo_entity_type', entityType)
                .eq('runo_branch_id', branchId)
                .eq('runo_date', targetDate)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    // No record for today yet
                    return null;
                }
                logger.error(`Error getting current running number: ${error}`);
                return null;
            }

            return data;
        } catch (error) {
            logger.error(`Error getting current running number: ${error}`);
            return null;
        }
    }

    /**
     * Reset running number for a specific date (manual reset if needed)
     */
    async resetRunningNumber(
        entityType: RunningNumberEntity,
        branchId: number,
        date: string,
        remark?: string
    ): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.tableName)
                .upsert({
                    runo_entity_type: entityType,
                    runo_branch_id: branchId,
                    runo_prefix: this.defaultPrefix,
                    runo_date: date,
                    runo_last_number: 0,
                    runo_remark: remark || 'Manual reset',
                    runo_updated_date: new Date().toISOString()
                });

            if (error) {
                logger.error(`Error resetting running number: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error resetting running number: ${error}`);
            return false;
        }
    }

    /**
     * Pad number with leading zeros (e.g., 1 -> 0001)
     */
    private padNumber(num: number): string {
        return num.toString().padStart(this.numberPadding, '0');
    }
}

export const RunningNumber_Repository = new DtRunningNumberRepository();