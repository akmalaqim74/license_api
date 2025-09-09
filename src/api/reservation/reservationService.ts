import { StatusCodes } from "http-status-codes";

import type { Reservation, ReservationWithDetails, TableAvailability } from "@/api/reservation/reservationModel";
import { reservationRepository } from "@/api/reservation/reservationRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class ReservationService {
  /**
   * Create a new reservation
   */
  async createReservation(reservationData: {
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
  }): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Validate reservation date is not in the past
      const reservationDateTime = new Date(`${reservationData.reservationDate}T${reservationData.reservationTime}:00`);
      const now = new Date();
      
      if (reservationDateTime < now) {
        return ServiceResponse.failure(
          "Reservation date and time cannot be in the past",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Check if the selected table is available at the requested time
      const availability = await reservationRepository.getTableAvailability(
        reservationData.branchGuid,
        reservationData.reservationDate,
        reservationData.reservationTime,
        reservationData.partySize,
        reservationData.durationMinutes
      );

      const requestedTable = availability.find(table => table.branchTableGuid === reservationData.branchTableGuid);
      
      if (!requestedTable || !requestedTable.available) {
        return ServiceResponse.failure(
          "Selected table is not available at the requested time",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Create the reservation
      const reservationGuid = await reservationRepository.create(reservationData);

      return ServiceResponse.success(
        "Reservation created successfully",
        { guid: reservationGuid },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating reservation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve a reservation by GUID
   */
  async findById(guid: string): Promise<ServiceResponse<ReservationWithDetails | null>> {
    try {
      const reservation = await reservationRepository.findById(guid);

      if (!reservation) {
        return ServiceResponse.failure(
          "Reservation not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Reservation retrieved successfully",
        reservation,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving reservation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve a reservation by QR code
   */
  async findByQRCode(qrCode: string): Promise<ServiceResponse<ReservationWithDetails | null>> {
    try {
      const reservation = await reservationRepository.findByQRCode(qrCode);

      if (!reservation) {
        return ServiceResponse.failure(
          "Reservation not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Reservation retrieved successfully",
        reservation,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving reservation by QR code: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve reservations for a user
   */
  async findByUser(userGuid: string, criteria?: {
    status?: string;
    fromDate?: string;
    toDate?: string;
    branchGuid?: string;
    limit?: number;
    offset?: number;
  }): Promise<ServiceResponse<ReservationWithDetails[] | null>> {
    try {
      const searchCriteria = {
        ...criteria,
      };

      const reservations = await reservationRepository.findByUser(userGuid, searchCriteria);

      return ServiceResponse.success(
        reservations.length === 0 ? "No reservations found for this user" : "Reservations retrieved successfully",
        reservations,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving user reservations: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving user reservations.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Search reservations
   */
  async searchReservations(criteria: {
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
  }): Promise<ServiceResponse<ReservationWithDetails[] | null>> {
    try {
      const reservations = await reservationRepository.search(criteria);

      return ServiceResponse.success(
        reservations.length === 0 ? "No reservations found matching criteria" : "Reservations retrieved successfully",
        reservations,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error searching reservations: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while searching reservations.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update reservation
   */
  async updateReservation(guid: string, updateData: {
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
  }): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if reservation exists
      const existingReservation = await reservationRepository.findById(guid);
      if (!existingReservation) {
        return ServiceResponse.failure(
          "Reservation not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if reservation can be modified (not cancelled or completed)
      if (existingReservation.cancelledAt || existingReservation.completedAt) {
        return ServiceResponse.failure(
          "Cannot modify a cancelled or completed reservation",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // If updating date, time, or table, check availability
      if (updateData.reservationDate || updateData.reservationTime || updateData.branchTableGuid) {
        const date = updateData.reservationDate || existingReservation.reservationDate;
        const time = updateData.reservationTime || existingReservation.reservationTime;
        const tableGuid = updateData.branchTableGuid || existingReservation.branchTableGuid;
        const partySize = updateData.partySize || existingReservation.partySize;
        const duration = updateData.durationMinutes || existingReservation.durationMinutes;

        // Validate new reservation date is not in the past
        const reservationDateTime = new Date(`${date}T${time}:00`);
        const now = new Date();
        
        if (reservationDateTime < now) {
          return ServiceResponse.failure(
            "Reservation date and time cannot be in the past",
            null,
            StatusCodes.BAD_REQUEST
          );
        }

        // Check availability for the new slot
        const availability = await reservationRepository.getTableAvailability(
          existingReservation.branchGuid,
          date,
          time,
          partySize,
          duration
        );

        const requestedTable = availability.find(table => table.branchTableGuid === tableGuid);
        
        if (!requestedTable || !requestedTable.available) {
          return ServiceResponse.failure(
            "Selected table is not available at the requested time",
            null,
            StatusCodes.CONFLICT
          );
        }
      }

      // Update reservation
      await reservationRepository.update(guid, updateData);

      return ServiceResponse.success(
        "Reservation updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating reservation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Cancel reservation
   */
  async cancelReservation(guid: string, cancellationReason: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if reservation exists
      const existingReservation = await reservationRepository.findById(guid);
      if (!existingReservation) {
        return ServiceResponse.failure(
          "Reservation not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if reservation can be cancelled (not already cancelled or completed)
      if (existingReservation.cancelledAt) {
        return ServiceResponse.failure(
          "Reservation is already cancelled",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      if (existingReservation.completedAt) {
        return ServiceResponse.failure(
          "Cannot cancel a completed reservation",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Cancel reservation
      await reservationRepository.cancel(guid, cancellationReason);

      return ServiceResponse.success(
        "Reservation cancelled successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error cancelling reservation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while cancelling reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Check in reservation
   */
  async checkInReservation(guid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if reservation exists
      const existingReservation = await reservationRepository.findById(guid);
      if (!existingReservation) {
        return ServiceResponse.failure(
          "Reservation not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if reservation can be checked in
      if (existingReservation.cancelledAt) {
        return ServiceResponse.failure(
          "Cannot check in a cancelled reservation",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      if (existingReservation.completedAt) {
        return ServiceResponse.failure(
          "Reservation is already completed",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      if (existingReservation.checkedInAt) {
        return ServiceResponse.failure(
          "Reservation is already checked in",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Check if reservation is for today or future
      const reservationDate = new Date(existingReservation.reservationDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (reservationDate < today) {
        return ServiceResponse.failure(
          "Cannot check in a past reservation",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Check in reservation
      await reservationRepository.checkIn(guid);

      return ServiceResponse.success(
        "Reservation checked in successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error checking in reservation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while checking in reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Complete reservation
   */
  async completeReservation(guid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if reservation exists
      const existingReservation = await reservationRepository.findById(guid);
      if (!existingReservation) {
        return ServiceResponse.failure(
          "Reservation not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if reservation can be completed
      if (existingReservation.cancelledAt) {
        return ServiceResponse.failure(
          "Cannot complete a cancelled reservation",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      if (existingReservation.completedAt) {
        return ServiceResponse.failure(
          "Reservation is already completed",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Complete reservation
      await reservationRepository.complete(guid);

      return ServiceResponse.success(
        "Reservation completed successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error completing reservation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while completing reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get table availability for a specific date, time and party size
   */
  async getTableAvailability(
    branchGuid: string,
    date: string,
    time: string,
    partySize: number,
    durationMinutes?: number
  ): Promise<ServiceResponse<TableAvailability[] | null>> {
    try {
      const duration = durationMinutes || 120;
      const availability = await reservationRepository.getTableAvailability(
        branchGuid,
        date,
        time,
        partySize,
        duration
      );

      return ServiceResponse.success(
        "Table availability retrieved successfully",
        availability,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error getting table availability: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while checking table availability.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get available time slots for a specific date and party size
   */
  async getAvailableTimeSlots(
    branchGuid: string,
    date: string,
    partySize: number,
    durationMinutes?: number
  ): Promise<ServiceResponse<{ time: string; available: boolean; availableTables: { branchTableGuid: string; tableNumber: string; capacity: number }[] }[] | null>> {
    try {
      const duration = durationMinutes || 120;
      const timeSlots = await reservationRepository.getAvailableTimeSlots(
        branchGuid,
        date,
        partySize,
        duration
      );

      return ServiceResponse.success(
        "Available time slots retrieved successfully",
        timeSlots,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error getting available time slots: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while getting available time slots.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Delete reservation (soft delete)
   */
  async deleteReservation(guid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if reservation exists
      const existingReservation = await reservationRepository.findById(guid);
      if (!existingReservation) {
        return ServiceResponse.failure(
          "Reservation not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Delete reservation
      await reservationRepository.delete(guid);

      return ServiceResponse.success(
        "Reservation deleted successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error deleting reservation: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while deleting reservation.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const reservationService = new ReservationService();