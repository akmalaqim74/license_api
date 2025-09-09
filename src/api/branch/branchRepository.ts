import { supabase } from "@/database/supabase";
import { Branch, BranchWithDistance } from "@/api/branch/branchModel";
import { logger } from "@/server";

export class BranchRepository {
    private readonly tableName = "dt_branch";

    /**
     * Find a branch by GUID
     */
    async findById(guid: string): Promise<Branch | null> {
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

            return this.mapToBranch(data);
        } catch (error) {
            logger.error(`Error finding branch by ID ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Find all active branches
     */
    async findAll(limit?: number, offset?: number): Promise<Branch[]> {
        try {
            let query = supabase
                .from(this.tableName)
                .select('*')
                .eq('is_deleted', false)
                .eq('is_active', true)
                .order('name', { ascending: true });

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

            return data?.map(this.mapToBranch) || [];
        } catch (error) {
            logger.error("Error finding all branches:", error);
            throw error;
        }
    }

    /**
     * Create a new branch
     */
    async create(branchData: Omit<Branch, "guid" | "createdAt" | "updatedAt" | "isDeleted">): Promise<string> {
        try {
            const branchToCreate = {
                name: branchData.name,
                code: branchData.code,
                address: branchData.address,
                city: branchData.city,
                state: branchData.state,
                postal_code: branchData.postalCode,
                phone_number: branchData.phoneNumber,
                latitude: branchData.latitude,
                longitude: branchData.longitude,
                opening_hours_data: branchData.openingHoursData,
                is_active: branchData.isActive ?? true,
                supports_pickup: branchData.supportsPickup ?? true,
                supports_reservations: branchData.supportsReservations ?? true,
                max_reservation_days: branchData.maxReservationDays ?? 7,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                is_deleted: false,
            };

            const { data, error } = await supabase
                .from(this.tableName)
                .insert(branchToCreate)
                .select('guid')
                .single();

            if (error) {
                throw error;
            }

            return data.guid;
        } catch (error) {
            logger.error("Error creating branch:", error);
            throw error;
        }
    }

    /**
     * Update an existing branch
     */
    async update(guid: string, branchData: Partial<Omit<Branch, "guid" | "createdAt" | "updatedAt">>): Promise<boolean> {
        try {
            const updateData: any = {
                updated_at: new Date().toISOString(),
            };

            if (branchData.name !== undefined) updateData.name = branchData.name;
            if (branchData.code !== undefined) updateData.code = branchData.code;
            if (branchData.address !== undefined) updateData.address = branchData.address;
            if (branchData.city !== undefined) updateData.city = branchData.city;
            if (branchData.state !== undefined) updateData.state = branchData.state;
            if (branchData.postalCode !== undefined) updateData.postal_code = branchData.postalCode;
            if (branchData.phoneNumber !== undefined) updateData.phone_number = branchData.phoneNumber;
            if (branchData.latitude !== undefined) updateData.latitude = branchData.latitude;
            if (branchData.longitude !== undefined) updateData.longitude = branchData.longitude;
            if (branchData.openingHoursData !== undefined) updateData.opening_hours_data = branchData.openingHoursData;
            if (branchData.isActive !== undefined) updateData.is_active = branchData.isActive;
            if (branchData.supportsPickup !== undefined) updateData.supports_pickup = branchData.supportsPickup;
            if (branchData.supportsReservations !== undefined) updateData.supports_reservations = branchData.supportsReservations;
            if (branchData.maxReservationDays !== undefined) updateData.max_reservation_days = branchData.maxReservationDays;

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
            logger.error(`Error updating branch ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Soft delete a branch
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
            logger.error(`Error deleting branch ${guid}:`, error);
            throw error;
        }
    }

    /**
     * Find nearby branches based on coordinates
     */
    async findNearby(latitude: number, longitude: number, radiusKm: number = 10, limit: number = 20): Promise<BranchWithDistance[]> {
        try {
            const branches = await this.findAll();
            
            const branchesWithDistance = branches.map(branch => {
                const distance = this.calculateDistance(latitude, longitude, branch.latitude, branch.longitude);
                return {
                    ...branch,
                    distance,
                };
            }).filter(branch => branch.distance <= radiusKm);

            branchesWithDistance.sort((a, b) => a.distance - b.distance);

            return branchesWithDistance.slice(0, limit);
        } catch (error) {
            logger.error("Error finding nearby branches:", error);
            throw error;
        }
    }

    /**
     * Search branches by various criteria
     */
    async search(criteria: {
        search?: string;
        city?: string;
        state?: string;
        supportsPickup?: boolean;
        supportsReservations?: boolean;
        limit?: number;
        offset?: number;
    }): Promise<Branch[]> {
        try {
            let query = supabase
                .from(this.tableName)
                .select('*')
                .eq('is_deleted', false)
                .eq('is_active', true);

            if (criteria.city) {
                query = query.eq('city', criteria.city);
            }

            if (criteria.state) {
                query = query.eq('state', criteria.state);
            }

            if (criteria.supportsPickup !== undefined) {
                query = query.eq('supports_pickup', criteria.supportsPickup);
            }

            if (criteria.supportsReservations !== undefined) {
                query = query.eq('supports_reservations', criteria.supportsReservations);
            }

            if (criteria.limit) {
                query = query.limit(criteria.limit);
            }

            if (criteria.offset) {
                query = query.range(criteria.offset, criteria.offset + (criteria.limit || 20) - 1);
            }

            const { data, error } = await query;

            if (error) {
                throw error;
            }

            let branches = data?.map(this.mapToBranch) || [];

            // Apply text search filter if provided (since Supabase doesn't support full-text search easily)
            if (criteria.search) {
                const searchTerm = criteria.search.toLowerCase();
                branches = branches.filter(branch => 
                    branch.name.toLowerCase().includes(searchTerm) ||
                    branch.address.toLowerCase().includes(searchTerm) ||
                    branch.city.toLowerCase().includes(searchTerm) ||
                    branch.code.toLowerCase().includes(searchTerm)
                );
            }

            return branches;
        } catch (error) {
            logger.error("Error searching branches:", error);
            throw error;
        }
    }

    /**
     * Check if a branch code is unique
     */
    async findByCode(code: string): Promise<Branch | null> {
        try {
            const { data, error } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('code', code)
                .eq('is_deleted', false)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return null; // Not found
                }
                throw error;
            }

            return this.mapToBranch(data);
        } catch (error) {
            logger.error(`Error finding branch by code ${code}:`, error);
            throw error;
        }
    }

    /**
     * Calculate distance between two coordinates using Haversine formula
     */
    private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.degreesToRadians(lat2 - lat1);
        const dLon = this.degreesToRadians(lon2 - lon1);
        
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(this.degreesToRadians(lat1)) * Math.cos(this.degreesToRadians(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;
        
        return Math.round(distance * 100) / 100; // Round to 2 decimal places
    }

    private degreesToRadians(degrees: number): number {
        return degrees * (Math.PI / 180);
    }

    /**
     * Map database row to Branch object
     */
    private mapToBranch(data: any): Branch {
        return {
            guid: data.guid,
            name: data.name,
            code: data.code,
            address: data.address,
            city: data.city,
            state: data.state,
            postalCode: data.postal_code,
            phoneNumber: data.phone_number,
            latitude: data.latitude,
            longitude: data.longitude,
            openingHoursData: data.opening_hours_data,
            isActive: data.is_active,
            supportsPickup: data.supports_pickup,
            supportsReservations: data.supports_reservations,
            maxReservationDays: data.max_reservation_days,
            createdAt: new Date(data.created_at),
            updatedAt: new Date(data.updated_at),
            isDeleted: data.is_deleted,
        };
    }
}

export const branchRepository = new BranchRepository();