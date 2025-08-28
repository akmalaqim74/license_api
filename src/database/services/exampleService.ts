import { BaseService } from './baseService';

// Example service - replace with your actual entities
export class UserService extends BaseService {
    constructor() {
        super('users'); // Replace with your actual table name
    }

    async findByEmail(email: string) {
        const { data, error } = await this.table
            .select('*')
            .eq('email', email)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return null; // Not found
            }
            throw new Error(`Error finding user by email: ${error.message}`);
        }

        return data;
    }

    async findActiveUsers() {
        return this.findAll({
            filters: { deleted_at: null },
            orderBy: { column: 'created_at', ascending: false }
        });
    }
}

// Export an instance for easy use
export const userService = new UserService();