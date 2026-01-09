// UMAI Restaurant Slot Monitor Service
import axios from 'axios';
import { supabase } from '@/database/supabase';
import { umaiConfig, addDays, formatDate, generateBookingUrl } from '@/config/umai-config';
import { UmaiMockData } from './umai-mock-data';
import { logger } from '@/server';
import type {
  UmaiApiResponse,
  UmaiCalendarResponse,
  DateCheckResult,
  AvailableSlot,
  MonitoredDate,
  UmaiMonitoredDateRow
} from '@/types/umai-types';

class UmaiService {
  private useMockData = false;

  // Toggle mock data mode
  toggleMockData(): boolean {
    this.useMockData = !this.useMockData;
    logger.info(`UMAI mock data mode: ${this.useMockData ? 'ENABLED' : 'DISABLED'}`);
    return this.useMockData;
  }

  // Get current mock data status
  isMockDataEnabled(): boolean {
    return this.useMockData;
  }

  // Check a single date for available slots
  async checkSingleDate(
    date: string,
    partySize: number = umaiConfig.defaultPartySize,
    saveToDb: boolean = true  // New parameter to control database saving
  ): Promise<DateCheckResult> {
    try {
      logger.info(`Checking slots for date: ${date}, party size: ${partySize}`);

      let apiResponse: UmaiApiResponse;

      if (this.useMockData) {
        // Use mock data
        const mockDate = new Date(date);
        const today = new Date();
        const dayOffset = Math.floor((mockDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        apiResponse = UmaiMockData.getMockSequence(date, dayOffset);
        logger.info(`Using mock data for ${date}`);
      } else {
        // Call real API
        const response = await axios.get(umaiConfig.apiUrl, {
          params: {
            party_size: partySize,
            date: date
          },
          headers: {
            'venue-api-key': umaiConfig.venueApiKey,
            'accept': 'application/json',
            'origin': umaiConfig.origin,
            'referer': umaiConfig.referer
          },
          timeout: 10000
        });

        apiResponse = response.data;
      }

      // Parse the response
      const result = this.parseApiResponse(apiResponse, date, partySize);

      // Only save to database if requested
      if (saveToDb) {
        await this.updateDateStatus(date, result.status, result.slots);
      }

      return result;
    } catch (error) {
      logger.error(`Error checking date ${date}: ${error}`);
      return {
        date,
        status: 'closed',
        slots: []
      };
    }
  }

  // Parse UMAI API response to determine availability
  private parseApiResponse(response: UmaiApiResponse, date: string, partySize: number): DateCheckResult {
    // Check if closed
    if (response.closed) {
      return {
        date,
        status: 'closed',
        slots: []
      };
    }

    // Check if no slots
    if (response.no_slots || !response.pacings || response.pacings.length === 0) {
      return {
        date,
        status: 'open_no_slots',
        slots: []
      };
    }

    // Parse available slots
    const availableSlots = this.parseAvailableSlots(response, date, partySize);

    if (availableSlots.length > 0) {
      return {
        date,
        status: 'open_has_slots',
        slots: availableSlots
      };
    }

    return {
      date,
      status: 'open_no_slots',
      slots: []
    };
  }

  // Extract available slots from API response
  parseAvailableSlots(response: UmaiApiResponse, date: string, partySize: number): AvailableSlot[] {
    if (!response.pacings || response.pacings.length === 0) {
      return [];
    }

    const slots: AvailableSlot[] = [];

    for (const pacing of response.pacings) {
      // Check if slot is available: online === true AND is_enabled === true
      const isAvailable = pacing.rules.some(rule => rule.online && rule.is_enabled);

      if (isAvailable) {
        slots.push({
          date,
          sessionName: pacing.name,
          time: pacing.time,
          guestsLimit: pacing.guests_limit,
          bookingUrl: generateBookingUrl(date, partySize)
        });
      }
    }

    return slots;
  }

  // Fetch calendar availability for a range of dates
  async fetchCalendarAvailability(startDate: string, endDate: string, partySize: number): Promise<UmaiCalendarResponse | null> {
    try {
      if (this.useMockData) {
        logger.info('Using mock data for calendar availability');
        return UmaiMockData.mockCalendar(startDate, endDate);
      }

      const response = await axios.get(`${umaiConfig.apiUrl}/calendar`, {
        params: {
          party_size: partySize,
          start_date: startDate, // Format: DD-MM-YYYY
          end_date: endDate      // Format: DD-MM-YYYY
        },
        headers: {
          'venue-api-key': umaiConfig.venueApiKey,
          'accept': 'application/json',
          'origin': umaiConfig.origin,
          'referer': umaiConfig.referer
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      logger.error(`Error fetching calendar availability: ${error}`);
      return null;
    }
  }

  // Smart logic: Find first closed date + check next 5 days
  // REFACTORED: Uses Calendar API (1 call) instead of sequential scanning (up to 30 calls)
  async findClosedDateRange(): Promise<string[]> {
    const today = new Date();
    // Start date: Tomorrow (DD-MM-YYYY)
    const startDateObj = addDays(today, 1);
    const startDate = this.formatDateForCalendar(startDateObj);

    // End date: Start + 30 days (DD-MM-YYYY)
    const endDateObj = addDays(startDateObj, umaiConfig.maxDaysToScan);
    const endDate = this.formatDateForCalendar(endDateObj);

    logger.info(`Fetching calendar from ${startDate} to ${endDate} to find closed dates...`);

    const calendar = await this.fetchCalendarAvailability(startDate, endDate, umaiConfig.defaultPartySize);

    if (!calendar) {
      logger.warn('Failed to fetch calendar. Falling back to simple next 7 days.');
      return this.getFallbackDates();
    }

    // Find first closed date in the calendar
    // Keys are YYYY-MM-DD
    const sortedDates = Object.keys(calendar).sort();

    let firstClosedDate: string | null = null;

    for (const dateStr of sortedDates) {
      const dayData = calendar[dateStr];
      if (!dayData.is_open) {
        firstClosedDate = dateStr;
        break;
      }
    }

    if (firstClosedDate) {
      logger.info(`Found closed date via Calendar: ${firstClosedDate}. Monitoring this date + next ${umaiConfig.daysAfterClosedDate} days.`);

      const closedDateObj = new Date(firstClosedDate);
      const datesToMonitor: string[] = [];

      for (let j = 0; j <= umaiConfig.daysAfterClosedDate; j++) {
        datesToMonitor.push(formatDate(addDays(closedDateObj, j)));
      }

      // Clear old monitored dates and save new ones
      await this.clearMonitoredDates();
      for (const monitorDate of datesToMonitor) {
        // We could optimize this by checking 'calendar' data here to set initial status!
        // But sticking to existing flow for safety.
        await this.updateDateStatus(monitorDate, 'pending_check', []);
      }

      logger.info(`Now monitoring ${datesToMonitor.length} dates: ${datesToMonitor.join(', ')}`);
      return datesToMonitor;
    }

    logger.warn('No closed date found in calendar. Monitoring next 7 days.');
    return this.getFallbackDates();
  }

  // Helper for fallback dates
  private async getFallbackDates(): Promise<string[]> {
    const today = new Date();
    const datesToMonitor: string[] = [];
    const currentDate = addDays(today, 1);

    for (let i = 0; i < 7; i++) {
      datesToMonitor.push(formatDate(addDays(currentDate, i)));
    }

    await this.clearMonitoredDates();
    for (const monitorDate of datesToMonitor) {
      await this.updateDateStatus(monitorDate, 'pending_check', []);
    }

    return datesToMonitor;
  }

  // Helper: Format date for Calendar API (DD-MM-YYYY)
  private formatDateForCalendar(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`; // Different from YYYY-MM-DD
  }

  // Check multiple dates (can be parallel or sequential)
  async checkMultipleDates(dates: string[], partySize: number = umaiConfig.defaultPartySize): Promise<DateCheckResult[]> {
    logger.info(`Checking ${dates.length} dates: ${dates.join(', ')}`);

    // Check all dates in parallel for speed
    const promises = dates.map(date => this.checkSingleDate(date, partySize));
    const results = await Promise.all(promises);

    return results;
  }

  // Get monitored dates from database
  async getMonitoredDates(): Promise<MonitoredDate[]> {
    try {
      const { data, error } = await supabase
        .from('umai_monitored_dates')
        .select('*')
        .order('date', { ascending: true });

      if (error) {
        logger.error(`Error fetching monitored dates: ${error}`);
        return [];
      }

      return (data || []).map((row: UmaiMonitoredDateRow) => ({
        date: formatDate(new Date(row.date)),
        status: row.status as 'closed' | 'open_no_slots' | 'open_has_slots',
        lastChecked: new Date(row.last_checked)
      }));
    } catch (error) {
      logger.error(`Error in getMonitoredDates: ${error}`);
      return [];
    }
  }

  // Clear all monitored dates from database
  async clearMonitoredDates(): Promise<void> {
    try {
      const { error } = await supabase
        .from('umai_monitored_dates')
        .delete()
        .neq('id', 0); // Delete all rows

      if (error) {
        logger.error(`Error clearing monitored dates: ${error}`);
      } else {
        logger.info('Cleared all monitored dates');
      }
    } catch (error) {
      logger.error(`Error in clearMonitoredDates: ${error}`);
    }
  }

  // Update date status in database
  async updateDateStatus(date: string, status: string, slots: AvailableSlot[] = []): Promise<void> {
    try {
      const slotsData = slots.length > 0 ? slots : null;

      const { error } = await supabase
        .from('umai_monitored_dates')
        .upsert({
          date,
          status,
          last_checked: new Date().toISOString(),
          slots_data: slotsData
        }, {
          onConflict: 'date'
        });

      if (error) {
        logger.error(`Error updating date status: ${error}`);
      }
    } catch (error) {
      logger.error(`Error in updateDateStatus: ${error}`);
    }
  }

  // Log check to database
  async logCheck(datesChecked: string[], slots: AvailableSlot[], executionTimeMs: number, errorMessage?: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('umai_check_logs')
        .insert({
          checked_at: new Date().toISOString(),
          dates_checked: datesChecked,
          slots_found: slots.length,
          slots_data: slots.length > 0 ? slots : null,
          execution_time_ms: executionTimeMs,
          error_message: errorMessage || null
        });

      if (error) {
        logger.error(`Error logging check: ${error}`);
      }
    } catch (error) {
      logger.error(`Error in logCheck: ${error}`);
    }
  }

  // Get recent check logs from database
  async getRecentLogs(limit: number = 100): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('umai_check_logs')
        .select('*')
        .order('checked_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.error(`Error fetching logs: ${error}`);
        return [];
      }

      return data || [];
    } catch (error) {
      logger.error(`Error in getRecentLogs: ${error}`);
      return [];
    }
  }

  // Get check stats
  async getCheckStats(): Promise<{ totalChecks: number; slotsFoundCount: number }> {
    try {
      const { data, error } = await supabase
        .from('umai_check_logs')
        .select('id, slots_found');

      if (error) {
        logger.error(`Error fetching stats: ${error}`);
        return { totalChecks: 0, slotsFoundCount: 0 };
      }

      const totalChecks = data?.length || 0;
      const slotsFoundCount = data?.filter(log => log.slots_found > 0).length || 0;

      return { totalChecks, slotsFoundCount };
    } catch (error) {
      logger.error(`Error in getCheckStats: ${error}`);
      return { totalChecks: 0, slotsFoundCount: 0 };
    }
  }
}

export const umaiService = new UmaiService();
