// UMAI Mock Data Service for Testing
import type { UmaiApiResponse } from '@/types/umai-types';

export class UmaiMockData {
  // Mock response for a closed date (restaurant hasn't released slots yet)
  static mockClosedDate(date: string): UmaiApiResponse {
    return {
      date,
      closed: true,
      no_slots: false,
      pacings: []
    };
  }

  // Mock response for open date but no slots available (fully booked)
  static mockOpenNoSlots(date: string): UmaiApiResponse {
    return {
      date,
      closed: false,
      no_slots: true,
      pacings: []
    };
  }

  // Mock response for open date with available slots
  static mockOpenWithSlots(date: string): UmaiApiResponse {
    return {
      date,
      closed: false,
      no_slots: false,
      pacings: [
        {
          time: '18:00',
          name: 'First Session',
          guests_limit: 4,
          rules: [
            {
              online: true,
              is_enabled: true
            }
          ]
        },
        {
          time: '20:00',
          name: 'Second Session',
          guests_limit: 2,
          rules: [
            {
              online: true,
              is_enabled: true
            }
          ]
        },
        {
          time: '22:00',
          name: 'Third Session',
          guests_limit: 6,
          rules: [
            {
              online: true,
              is_enabled: true
            }
          ]
        }
      ]
    };
  }

  // Mock response for disabled slots (online or enabled is false)
  static mockDisabledSlots(date: string): UmaiApiResponse {
    return {
      date,
      closed: false,
      no_slots: false,
      pacings: [
        {
          time: '18:00',
          name: 'First Session',
          guests_limit: 4,
          rules: [
            {
              online: false, // Offline
              is_enabled: true
            }
          ]
        },
        {
          time: '20:00',
          name: 'Second Session',
          guests_limit: 2,
          rules: [
            {
              online: true,
              is_enabled: false // Disabled
            }
          ]
        }
      ]
    };
  }

  // Get mock response based on scenario type
  static getMockResponse(scenario: 'closed' | 'open_no_slots' | 'open_with_slots' | 'disabled', date: string): UmaiApiResponse {
    switch (scenario) {
      case 'closed':
        return this.mockClosedDate(date);
      case 'open_no_slots':
        return this.mockOpenNoSlots(date);
      case 'open_with_slots':
        return this.mockOpenWithSlots(date);
      case 'disabled':
        return this.mockDisabledSlots(date);
      default:
        return this.mockClosedDate(date);
    }
  }

  // Simulate realistic sequence: tomorrow is full, day after is closed
  static getMockSequence(date: string, dayOffset: number): UmaiApiResponse {
    if (dayOffset === 1) {
      // Tomorrow: open WITH slots (for testing notifications)
      return this.mockOpenWithSlots(date);
    } else if (dayOffset >= 2 && dayOffset <= 7) {
      // Days 2-7: closed (haven't released slots yet)
      return this.mockClosedDate(date);
    } else {
      // Beyond day 7: some have slots
      if (dayOffset % 3 === 0) {
        return this.mockOpenWithSlots(date);
      } else {
        return this.mockClosedDate(date);
      }
    }
  }

  // Mock Calendar API response
  static mockCalendar(startDate: string, endDate: string): import('@/types/umai-types').UmaiCalendarResponse {
    const calendar: import('@/types/umai-types').UmaiCalendarResponse = {};
    const start = new Date(startDate.split('-').reverse().join('-')); // Format: DD-MM-YYYY -> YYYY-MM-DD
    const end = new Date(endDate.split('-').reverse().join('-'));
    const today = new Date(); // Use actual today for consistency with getMockSequence

    // Iterate from start to end date
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      // Format as YYYY-MM-DD for key
      const dateKey = d.toISOString().split('T')[0];

      // Calculate offset from today
      const dayOffset = Math.floor((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // Use logic consistent with getMockSequence
      let isOpen = false;

      if (dayOffset === 1) {
        // Tomorrow: Open (has slots)
        isOpen = true;
      } else if (dayOffset >= 2 && dayOffset <= 7) {
        // Days 2-7: Closed
        isOpen = false;
      } else {
        // Beyond day 7
        if (dayOffset % 3 === 0) {
          isOpen = true;
        } else {
          isOpen = false;
        }
      }

      calendar[dateKey] = {
        is_open: isOpen,
        fully_reserved: !isOpen,
        within_min_advance: true,
        within_max_advance: true,
        no_availability: !isOpen
      };
    }

    return calendar;
  }
}

export const umaiMockData = new UmaiMockData();
