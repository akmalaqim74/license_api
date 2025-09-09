import { supabase } from "@/database/supabase";
import type { Reservation, ReservationWithDetails, TableAvailability } from "@/api/reservation/reservationModel";
import { logger } from "@/server";

export class ReservationRepository {
  private readonly tableName = "dt_reservation";
  private readonly branchTableName = "dt_branch_table";
  private readonly branchTableName2 = "dt_branch";

  /**
   * Convert snake_case database fields to camelCase TypeScript objects
   */
  private mapToReservation(data: any): Reservation {
    return {
      guid: data.guid,
      userGuid: data.user_guid,
      branchGuid: data.branch_guid,
      branchTableGuid: data.branch_table_guid,
      customerName: data.customer_name,
      customerPhone: data.customer_phone,
      customerEmail: data.customer_email,
      partySize: data.party_size,
      reservationDate: data.reservation_date,
      reservationTime: data.reservation_time,
      durationMinutes: data.duration_minutes,
      reservationNumber: data.reservation_number,
      qrCode: data.qr_code,
      statusId: data.status_id,
      specialRequests: data.special_requests,
      checkedInAt: data.checked_in_at ? new Date(data.checked_in_at) : null,
      completedAt: data.completed_at ? new Date(data.completed_at) : null,
      cancelledAt: data.cancelled_at ? new Date(data.cancelled_at) : null,
      cancellationReason: data.cancellation_reason,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      isDeleted: data.is_deleted || false,
    };
  }

  /**
   * Convert snake_case database fields to camelCase for reservation with details
   */
  private mapToReservationWithDetails(data: any): ReservationWithDetails {
    const reservation = this.mapToReservation(data);
    return {
      ...reservation,
      branch: data.dt_branch ? {
        name: data.dt_branch.name,
        address: data.dt_branch.address,
        phoneNumber: data.dt_branch.phone_number,
        city: data.dt_branch.city,
      } : undefined,
      table: data.dt_branch_table ? {
        tableNumber: data.dt_branch_table.table_number,
        capacity: data.dt_branch_table.capacity,
      } : undefined,
    };
  }

  /**
   * Generate unique reservation number
   */
  private async generateReservationNumber(): Promise<string> {
    const today = new Date();
    const dateString = today.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Get count of reservations today
    const { count } = await supabase
      .from(this.tableName)
      .select("*", { count: 'exact', head: true })
      .gte('created_at', `${today.toISOString().slice(0, 10)}T00:00:00Z`)
      .lt('created_at', `${today.toISOString().slice(0, 10)}T23:59:59Z`);

    const reservationCount = (count || 0) + 1;
    return `R${dateString}${reservationCount.toString().padStart(4, '0')}`;
  }

  /**
   * Generate QR code string for reservation
   */
  private generateQRCode(reservationGuid: string): string {
    return `RES_${reservationGuid}_${Date.now()}`;
  }

  /**
   * Create a new reservation
   */
  async create(reservationData: {
    userGuid?: string | null;
    branchGuid: string;
    branchTableGuid: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string | null;
    partySize: number;
    reservationDate: string;
    reservationTime: string;
    durationMinutes: number;
    specialRequests?: string | null;
  }): Promise<string> {
    try {
      const reservationGuid = crypto.randomUUID();
      const reservationNumber = await this.generateReservationNumber();
      const qrCode = this.generateQRCode(reservationGuid);

      const { error } = await supabase
        .from(this.tableName)
        .insert({
          guid: reservationGuid,
          user_guid: reservationData.userGuid,
          branch_guid: reservationData.branchGuid,
          branch_table_guid: reservationData.branchTableGuid,
          customer_name: reservationData.customerName,
          customer_phone: reservationData.customerPhone,
          customer_email: reservationData.customerEmail,
          party_size: reservationData.partySize,
          reservation_date: reservationData.reservationDate,
          reservation_time: reservationData.reservationTime,
          duration_minutes: reservationData.durationMinutes,
          reservation_number: reservationNumber,
          qr_code: qrCode,
          status_id: 1, // Default to "Confirmed" status
          special_requests: reservationData.specialRequests,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_deleted: false,
        });

      if (error) {
        logger.error(`Error creating reservation: ${error.message}`);
        throw new Error(`Failed to create reservation: ${error.message}`);
      }

      return reservationGuid;
    } catch (error) {
      logger.error(`Error creating reservation: ${error}`);
      throw error;
    }
  }

  /**
   * Find reservation by GUID with branch and table details
   */
  async findById(guid: string): Promise<ReservationWithDetails | null> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select(`
          *,
          dt_branch:branch_guid (
            name,
            address,
            phone_number,
            city
          ),
          dt_branch_table:branch_table_guid (
            table_number,
            capacity
          )
        `)
        .eq('guid', guid)
        .eq('is_deleted', false)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToReservationWithDetails(data);
    } catch (error) {
      logger.error(`Error finding reservation by ID ${guid}: ${error}`);
      throw error;
    }
  }

  /**
   * Find reservation by QR code
   */
  async findByQRCode(qrCode: string): Promise<ReservationWithDetails | null> {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select(`
          *,
          dt_branch:branch_guid (
            name,
            address,
            phone_number,
            city
          ),
          dt_branch_table:branch_table_guid (
            table_number,
            capacity
          )
        `)
        .eq('qr_code', qrCode)
        .eq('is_deleted', false)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapToReservationWithDetails(data);
    } catch (error) {
      logger.error(`Error finding reservation by QR code ${qrCode}: ${error}`);
      throw error;
    }
  }

  /**
   * Find reservations for a user
   */
  async findByUser(userGuid: string, criteria?: {
    status?: string;
    fromDate?: string;
    toDate?: string;
    branchGuid?: string;
    limit?: number;
    offset?: number;
  }): Promise<ReservationWithDetails[]> {
    try {
      let query = supabase
        .from(this.tableName)
        .select(`
          *,
          dt_branch:branch_guid (
            name,
            address,
            phone_number,
            city
          ),
          dt_branch_table:branch_table_guid (
            table_number,
            capacity
          )
        `)
        .eq('user_guid', userGuid)
        .eq('is_deleted', false);

      if (criteria?.status) {
        query = query.eq('status_id', criteria.status);
      }

      if (criteria?.fromDate) {
        query = query.gte('reservation_date', criteria.fromDate);
      }

      if (criteria?.toDate) {
        query = query.lte('reservation_date', criteria.toDate);
      }

      if (criteria?.branchGuid) {
        query = query.eq('branch_guid', criteria.branchGuid);
      }

      query = query
        .order('reservation_date', { ascending: true })
        .order('reservation_time', { ascending: true });

      if (criteria?.limit) {
        query = query.limit(criteria.limit);
      }

      if (criteria?.offset) {
        query = query.range(criteria.offset, (criteria.offset + (criteria.limit || 20)) - 1);
      }

      const { data, error } = await query;

      if (error) {
        logger.error(`Error finding user reservations: ${error.message}`);
        throw new Error(`Failed to find user reservations: ${error.message}`);
      }

      return (data || []).map(item => this.mapToReservationWithDetails(item));
    } catch (error) {
      logger.error(`Error finding reservations for user ${userGuid}: ${error}`);
      throw error;
    }
  }

  /**
   * Search reservations with filters
   */
  async search(criteria: {
    branchGuid?: string;
    userGuid?: string;
    reservationNumber?: string;
    customerPhone?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<ReservationWithDetails[]> {
    try {
      let query = supabase
        .from(this.tableName)
        .select(`
          *,
          dt_branch:branch_guid (
            name,
            address,
            phone_number,
            city
          ),
          dt_branch_table:branch_table_guid (
            table_number,
            capacity
          )
        `)
        .eq('is_deleted', false);

      if (criteria.branchGuid) {
        query = query.eq('branch_guid', criteria.branchGuid);
      }

      if (criteria.userGuid) {
        query = query.eq('user_guid', criteria.userGuid);
      }

      if (criteria.reservationNumber) {
        query = query.ilike('reservation_number', `%${criteria.reservationNumber}%`);
      }

      if (criteria.customerPhone) {
        query = query.ilike('customer_phone', `%${criteria.customerPhone}%`);
      }

      if (criteria.status) {
        query = query.eq('status_id', criteria.status);
      }

      if (criteria.fromDate) {
        query = query.gte('reservation_date', criteria.fromDate);
      }

      if (criteria.toDate) {
        query = query.lte('reservation_date', criteria.toDate);
      }

      // Add sorting
      const sortBy = criteria.sortBy || 'reservation_date';
      const sortOrder = criteria.sortOrder === 'desc';
      query = query.order(sortBy === 'reservationDate' ? 'reservation_date' : 
                         sortBy === 'reservationTime' ? 'reservation_time' :
                         sortBy === 'reservationNumber' ? 'reservation_number' : 
                         'created_at', 
                         { ascending: !sortOrder });

      if (criteria.limit) {
        query = query.limit(criteria.limit);
      }

      if (criteria.offset) {
        query = query.range(criteria.offset, (criteria.offset + (criteria.limit || 20)) - 1);
      }

      const { data, error } = await query;

      if (error) {
        logger.error(`Error searching reservations: ${error.message}`);
        throw new Error(`Failed to search reservations: ${error.message}`);
      }

      return (data || []).map(item => this.mapToReservationWithDetails(item));
    } catch (error) {
      logger.error(`Error searching reservations: ${error}`);
      throw error;
    }
  }

  /**
   * Update reservation
   */
  async update(guid: string, updateData: {
    branchTableGuid?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string | null;
    partySize?: number;
    reservationDate?: string;
    reservationTime?: string;
    durationMinutes?: number;
    specialRequests?: string | null;
    statusId?: number;
  }): Promise<void> {
    try {
      const updates: any = {
        updated_at: new Date().toISOString(),
      };

      if (updateData.branchTableGuid !== undefined) updates.branch_table_guid = updateData.branchTableGuid;
      if (updateData.customerName !== undefined) updates.customer_name = updateData.customerName;
      if (updateData.customerPhone !== undefined) updates.customer_phone = updateData.customerPhone;
      if (updateData.customerEmail !== undefined) updates.customer_email = updateData.customerEmail;
      if (updateData.partySize !== undefined) updates.party_size = updateData.partySize;
      if (updateData.reservationDate !== undefined) updates.reservation_date = updateData.reservationDate;
      if (updateData.reservationTime !== undefined) updates.reservation_time = updateData.reservationTime;
      if (updateData.durationMinutes !== undefined) updates.duration_minutes = updateData.durationMinutes;
      if (updateData.specialRequests !== undefined) updates.special_requests = updateData.specialRequests;
      if (updateData.statusId !== undefined) updates.status_id = updateData.statusId;

      const { error } = await supabase
        .from(this.tableName)
        .update(updates)
        .eq('guid', guid);

      if (error) {
        logger.error(`Error updating reservation: ${error.message}`);
        throw new Error(`Failed to update reservation: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error updating reservation ${guid}: ${error}`);
      throw error;
    }
  }

  /**
   * Cancel reservation
   */
  async cancel(guid: string, cancellationReason: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({
          cancelled_at: new Date().toISOString(),
          cancellation_reason: cancellationReason,
          updated_at: new Date().toISOString(),
        })
        .eq('guid', guid);

      if (error) {
        logger.error(`Error cancelling reservation: ${error.message}`);
        throw new Error(`Failed to cancel reservation: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error cancelling reservation ${guid}: ${error}`);
      throw error;
    }
  }

  /**
   * Check in reservation
   */
  async checkIn(guid: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({
          checked_in_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('guid', guid);

      if (error) {
        logger.error(`Error checking in reservation: ${error.message}`);
        throw new Error(`Failed to check in reservation: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error checking in reservation ${guid}: ${error}`);
      throw error;
    }
  }

  /**
   * Complete reservation
   */
  async complete(guid: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('guid', guid);

      if (error) {
        logger.error(`Error completing reservation: ${error.message}`);
        throw new Error(`Failed to complete reservation: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error completing reservation ${guid}: ${error}`);
      throw error;
    }
  }

  /**
   * Check table availability for a specific date, time and party size
   */
  async getTableAvailability(
    branchGuid: string,
    date: string,
    time: string,
    partySize: number,
    durationMinutes: number = 120
  ): Promise<TableAvailability[]> {
    try {
      // Get all tables for the branch that can accommodate the party size
      const { data: tables, error: tablesError } = await supabase
        .from(this.branchTableName)
        .select('guid, table_number, capacity')
        .eq('branch_guid', branchGuid)
        .gte('capacity', partySize)
        .eq('is_active', true);

      if (tablesError) {
        logger.error(`Error fetching tables: ${tablesError.message}`);
        throw new Error(`Failed to fetch tables: ${tablesError.message}`);
      }

      if (!tables || tables.length === 0) {
        return [];
      }

      // Calculate time window for conflict check
      const requestedDateTime = new Date(`${date}T${time}:00`);
      const requestedEndTime = new Date(requestedDateTime.getTime() + durationMinutes * 60000);

      const availability: TableAvailability[] = [];

      // Check each table for conflicts
      for (const table of tables) {
        const { data: conflicts, error: conflictsError } = await supabase
          .from(this.tableName)
          .select('reservation_time, duration_minutes')
          .eq('branch_table_guid', table.guid)
          .eq('reservation_date', date)
          .is('cancelled_at', null)
          .eq('is_deleted', false);

        if (conflictsError) {
          logger.error(`Error checking conflicts for table ${table.guid}: ${conflictsError.message}`);
          continue;
        }

        let isAvailable = true;
        let nextAvailableSlot: string | null = null;

        if (conflicts && conflicts.length > 0) {
          for (const conflict of conflicts) {
            const conflictStartTime = new Date(`${date}T${conflict.reservation_time}:00`);
            const conflictEndTime = new Date(conflictStartTime.getTime() + (conflict.duration_minutes || 120) * 60000);

            // Check if requested time overlaps with existing reservation
            if (
              (requestedDateTime < conflictEndTime) &&
              (requestedEndTime > conflictStartTime)
            ) {
              isAvailable = false;
              // Calculate next available slot after this conflict
              const nextSlot = new Date(conflictEndTime.getTime() + 30 * 60000); // 30 minutes buffer
              if (!nextAvailableSlot || nextSlot < new Date(nextAvailableSlot)) {
                nextAvailableSlot = nextSlot.toTimeString().slice(0, 5);
              }
            }
          }
        }

        availability.push({
          branchTableGuid: table.guid,
          tableNumber: table.table_number,
          capacity: table.capacity,
          available: isAvailable,
          nextAvailableSlot,
        });
      }

      return availability;
    } catch (error) {
      logger.error(`Error checking table availability: ${error}`);
      throw error;
    }
  }

  /**
   * Get available time slots for a specific date and party size
   */
  async getAvailableTimeSlots(
    branchGuid: string,
    date: string,
    partySize: number,
    durationMinutes: number = 120
  ): Promise<{ time: string; available: boolean; availableTables: { branchTableGuid: string; tableNumber: string; capacity: number }[] }[]> {
    try {
      // Generate time slots from 9:00 AM to 10:00 PM every 30 minutes
      const timeSlots = [];
      for (let hour = 9; hour <= 22; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          if (hour === 22 && minute > 0) break; // Stop at 10:00 PM
          const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          timeSlots.push(time);
        }
      }

      const results = [];

      for (const time of timeSlots) {
        const availability = await this.getTableAvailability(branchGuid, date, time, partySize, durationMinutes);
        const availableTables = availability
          .filter(table => table.available)
          .map(table => ({
            branchTableGuid: table.branchTableGuid,
            tableNumber: table.tableNumber,
            capacity: table.capacity,
          }));

        results.push({
          time,
          available: availableTables.length > 0,
          availableTables,
        });
      }

      return results;
    } catch (error) {
      logger.error(`Error getting available time slots: ${error}`);
      throw error;
    }
  }

  /**
   * Soft delete a reservation
   */
  async delete(guid: string): Promise<void> {
    try {
      const { error } = await supabase
        .from(this.tableName)
        .update({
          is_deleted: true,
          updated_at: new Date().toISOString(),
        })
        .eq('guid', guid);

      if (error) {
        logger.error(`Error deleting reservation: ${error.message}`);
        throw new Error(`Failed to delete reservation: ${error.message}`);
      }
    } catch (error) {
      logger.error(`Error deleting reservation ${guid}: ${error}`);
      throw error;
    }
  }
}

export const reservationRepository = new ReservationRepository();