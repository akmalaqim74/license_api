import { supabase } from "@/database/supabase";
import type { UserAddress } from "@/api/userAddress/userAddressModel";
import { logger } from "@/server";

export class UserAddressRepository {
  private readonly tableName = "dt_user_address";

  /**
   * Convert snake_case database fields to camelCase TypeScript objects
   */
  private mapToUserAddress(data: any): UserAddress {
    return {
      guid: data.guid,
      userGuid: data.user_guid,
      label: data.label,
      addressLine1: data.address_line1,
      addressLine2: data.address_line2,
      city: data.city,
      state: data.state,
      postalCode: data.postal_code,
      country: data.country,
      latitude: data.latitude,
      longitude: data.longitude,
      isDefault: data.is_default,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      isDeleted: data.is_deleted || false,
    };
  }

  /**
   * Create a new user address
   */
  async create(addressData: {
    userGuid: string;
    label: string;
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
    latitude?: number | null;
    longitude?: number | null;
    isDefault?: boolean;
  }): Promise<string> {
    try {
      const addressGuid = crypto.randomUUID();

      // If this is being set as default, unset all other default addresses for this user
      if (addressData.isDefault) {
        await this.unsetAllDefaultAddresses(addressData.userGuid);
      }

      const { error } = await supabase
        .from(this.tableName)
        .insert({
          guid: addressGuid,
          user_guid: addressData.userGuid,
          label: addressData.label,
          address_line1: addressData.addressLine1,
          address_line2: addressData.addressLine2,
          city: addressData.city,
          state: addressData.state,
          postal_code: addressData.postalCode,
          country: addressData.country || 'Malaysia',
          latitude: addressData.latitude,
          longitude: addressData.longitude,
          is_default: addressData.isDefault || false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_deleted: false,
        });

      if (error) {
        logger.error(`Error creating user address: ${error.message}`);
        throw new Error(`Failed to create user address: ${error.message}`);
      }

      return addressGuid;
    } catch (error) {
      logger.error(`Error creating user address: ${error}`);
      throw error;
    }
  }

  /**
   * Find address by GUID for a specific user
   */
  async findByGuid(userGuid: string, addressGuid: string): Promise<UserAddress | null> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .eq('user_guid', userGuid)
        .eq('guid', addressGuid)
        .eq('is_deleted', false)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToUserAddress(data);
    } catch (error) {
      logger.error(`Error finding user address by GUID ${addressGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Find all addresses for a user
   */
  async findByUser(userGuid: string, includeDeleted: boolean = false): Promise<UserAddress[]> {
    try {
      let query = supabase
        .from(this.tableName)
        .select('*')
        .eq('user_guid', userGuid);

      if (!includeDeleted) {
        query = query.eq('is_deleted', false);
      }

      query = query.order('is_default', { ascending: false })
                   .order('created_at', { ascending: false });

      const { data, error } = await query;

      if (error) {
        logger.error(`Error finding user addresses: ${error.message}`);
        throw new Error(`Failed to find user addresses: ${error.message}`);
      }

      return (data || []).map(item => this.mapToUserAddress(item));
    } catch (error) {
      logger.error(`Error finding addresses for user ${userGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Get user's default address
   */
  async findDefaultAddress(userGuid: string): Promise<UserAddress | null> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .eq('user_guid', userGuid)
        .eq('is_default', true)
        .eq('is_deleted', false)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToUserAddress(data);
    } catch (error) {
      logger.error(`Error finding default address for user ${userGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Update user address
   */
  async update(userGuid: string, addressGuid: string, updateData: {
    label?: string;
    addressLine1?: string;
    addressLine2?: string | null;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    latitude?: number | null;
    longitude?: number | null;
    isDefault?: boolean;
  }): Promise<void> {
    try {
      // If setting as default, unset all other default addresses for this user
      if (updateData.isDefault) {
        await this.unsetAllDefaultAddresses(userGuid);
      }

      const updates: any = {
        updated_at: new Date().toISOString(),
      };

      if (updateData.label !== undefined) updates.label = updateData.label;
      if (updateData.addressLine1 !== undefined) updates.address_line1 = updateData.addressLine1;
      if (updateData.addressLine2 !== undefined) updates.address_line2 = updateData.addressLine2;
      if (updateData.city !== undefined) updates.city = updateData.city;
      if (updateData.state !== undefined) updates.state = updateData.state;
      if (updateData.postalCode !== undefined) updates.postal_code = updateData.postalCode;
      if (updateData.country !== undefined) updates.country = updateData.country;
      if (updateData.latitude !== undefined) updates.latitude = updateData.latitude;
      if (updateData.longitude !== undefined) updates.longitude = updateData.longitude;
      if (updateData.isDefault !== undefined) updates.is_default = updateData.isDefault;

      const { error } = await supabase
        .from(this.tableName)
        .update(updates)
        .eq('user_guid', userGuid)
        .eq('guid', addressGuid);

      if (error) {
        logger.error(`Error updating user address: ${error.message}`);
        throw new Error(`Failed to update user address: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error updating user address ${addressGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Set address as default (and unset others)
   */
  async setAsDefault(userGuid: string, addressGuid: string): Promise<void> {
    try {
      // First unset all default addresses for this user
      await this.unsetAllDefaultAddresses(userGuid);

      // Then set the specified address as default
      const { error } = await supabase
        .from(this.tableName)
        .update({
          is_default: true,
          updated_at: new Date().toISOString(),
        })
        .eq('user_guid', userGuid)
        .eq('guid', addressGuid);

      if (error) {
        logger.error(`Error setting address as default: ${error.message}`);
        throw new Error(`Failed to set address as default: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error setting address ${addressGuid} as default: ${error}`);
      throw error;
    }
  }

  /**
   * Soft delete user address
   */
  async delete(userGuid: string, addressGuid: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({
          is_deleted: true,
          updated_at: new Date().toISOString(),
        })
        .eq('user_guid', userGuid)
        .eq('guid', addressGuid);

      if (error) {
        logger.error(`Error deleting user address: ${error.message}`);
        throw new Error(`Failed to delete user address: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error deleting user address ${addressGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Hard delete user address
   */
  async hardDelete(userGuid: string, addressGuid: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .delete()
        .eq('user_guid', userGuid)
        .eq('guid', addressGuid);

      if (error) {
        logger.error(`Error hard deleting user address: ${error.message}`);
        throw new Error(`Failed to hard delete user address: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error hard deleting user address ${addressGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Count total addresses for a user
   */
  async countUserAddresses(userGuid: string, includeDeleted: boolean = false): Promise<number> {
    try {
      let query = supabase
        .from(this.tableName)
        .select('*', { count: 'exact', head: true })
        .eq('user_guid', userGuid);

      if (!includeDeleted) {
        query = query.eq('is_deleted', false);
      }

      const { count, error } = await query;

      if (error) {
        logger.error(`Error counting user addresses: ${error.message}`);
        throw new Error(`Failed to count user addresses: ${error.message}`);
      }

      return count || 0;
    } catch (error) {
      logger.error(`Error counting addresses for user ${userGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Check if address belongs to user
   */
  async addressBelongsToUser(userGuid: string, addressGuid: string): Promise<boolean> {
    try {
      const { count, error } = await supabase
        .from(this.tableName)
        .select('*', { count: 'exact', head: true })
        .eq('user_guid', userGuid)
        .eq('guid', addressGuid)
        .eq('is_deleted', false);

      if (error) {
        logger.error(`Error checking address ownership: ${error.message}`);
        throw new Error(`Failed to check address ownership: ${error.message}`);
      }

      return (count || 0) > 0;
    } catch (error) {
      logger.error(`Error checking if address ${addressGuid} belongs to user ${userGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Find addresses within radius (for delivery zone checking)
   */
  async findAddressesWithinRadius(
    centerLatitude: number,
    centerLongitude: number,
    radiusKm: number
  ): Promise<UserAddress[]> {
    try {
      // Using Haversine formula to calculate distance
      // This is a simplified query - in production you might want to use PostGIS or similar
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null)
        .eq('is_deleted', false);

      if (error) {
        logger.error(`Error finding addresses within radius: ${error.message}`);
        throw new Error(`Failed to find addresses within radius: ${error.message}`);
      }

      if (!data) return [];

      // Filter addresses by distance (calculated in application)
      const filteredAddresses = data.filter(addr => {
        if (!addr.latitude || !addr.longitude) return false;
        
        const distance = this.calculateDistance(
          centerLatitude,
          centerLongitude,
          addr.latitude,
          addr.longitude
        );
        
        return distance <= radiusKm;
      });

      return filteredAddresses.map(item => this.mapToUserAddress(item));
    } catch (error) {
      logger.error(`Error finding addresses within radius: ${error}`);
      throw error;
    }
  }

  /**
   * Unset all default addresses for a user
   */
  private async unsetAllDefaultAddresses(userGuid: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({
          is_default: false,
          updated_at: new Date().toISOString(),
        })
        .eq('user_guid', userGuid)
        .eq('is_default', true);

      if (error) {
        logger.error(`Error unsetting default addresses: ${error.message}`);
        throw new Error(`Failed to unset default addresses: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error unsetting default addresses for user ${userGuid}: ${error}`);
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
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.degreesToRadians(lat1)) * Math.cos(this.degreesToRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  }

  /**
   * Convert degrees to radians
   */
  private degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

export const userAddressRepository = new UserAddressRepository();