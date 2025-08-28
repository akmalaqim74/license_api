import { supabase } from '../supabase';
import { DateUtils } from '../../common/utils/dateUtils';

export class BaseService {
    protected tableName: string;

    constructor(tableName: string) {
        this.tableName = tableName;
    }

    async findAll(options?: {
        select?: string;
        filters?: Record<string, any>;
        orderBy?: { column: string; ascending?: boolean };
        limit?: number;
        offset?: number;
    }) {
        let query = supabase.from(this.tableName).select(options?.select || '*');

        if (options?.filters) {
            Object.entries(options.filters).forEach(([key, value]) => {
                query = query.eq(key, value);
            });
        }

        if (options?.orderBy) {
            query = query.order(options.orderBy.column, {
                ascending: options.orderBy.ascending ?? true
            });
        }

        if (options?.limit) {
            query = query.limit(options.limit);
        }

        if (options?.offset) {
            query = query.range(options.offset, (options.offset + (options.limit || 10)) - 1);
        }

        const { data, error } = await query;

        if (error) {
            throw new Error(`Error fetching from ${this.tableName}: ${error.message}`);
        }

        return data?.map((item: any) => DateUtils.convertSupabaseTimestamps(item)) || [];
    }

    async findById(id: string | number, select?: string) {
        const { data, error } = await supabase
            .from(this.tableName)
            .select(select || '*')
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return null; // Not found
            }
            throw new Error(`Error fetching ${this.tableName} by id: ${error.message}`);
        }

        return data ? DateUtils.convertSupabaseTimestamps(data) : null;
    }

    async create(data: Record<string, any>) {
        const preparedData = DateUtils.prepareForSupabase({
            ...data,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        });

        const { data: result, error } = await supabase
            .from(this.tableName)
            .insert(preparedData)
            .select()
            .single();

        if (error) {
            throw new Error(`Error creating ${this.tableName}: ${error.message}`);
        }

        return DateUtils.convertSupabaseTimestamps(result);
    }

    async update(id: string | number, data: Record<string, any>) {
        const preparedData = DateUtils.prepareForSupabase({
            ...data,
            updated_at: new Date().toISOString()
        });

        const { data: result, error } = await supabase
            .from(this.tableName)
            .update(preparedData)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            throw new Error(`Error updating ${this.tableName}: ${error.message}`);
        }

        return DateUtils.convertSupabaseTimestamps(result);
    }

    async delete(id: string | number) {
        const { error } = await supabase
            .from(this.tableName)
            .delete()
            .eq('id', id);

        if (error) {
            throw new Error(`Error deleting from ${this.tableName}: ${error.message}`);
        }

        return true;
    }

    async softDelete(id: string | number) {
        return this.update(id, { deleted_at: new Date().toISOString() });
    }

    // Raw table access for complex operations
    get table() {
        return supabase.from(this.tableName);
    }
}