// UMAI Restaurant Slot Monitor Types

export interface AvailableSlot {
  date: string;
  sessionName: string;
  time: string;
  guestsLimit: number;
  bookingUrl: string;
}

export interface DateCheckResult {
  date: string;
  status: 'closed' | 'open_no_slots' | 'open_has_slots';
  slots: AvailableSlot[];
}

export interface UmaiStats {
  isRunning: boolean;
  useMockData: boolean;
  totalChecks: number;
  slotsFoundCount: number;
  lastCheckTime: Date | null;
  nextCheckTime: Date | null;
  monitoredDates: MonitoredDate[];
  availableSlots: AvailableSlot[];
}

export interface MonitoredDate {
  date: string;
  status: 'closed' | 'open_no_slots' | 'open_has_slots';
  lastChecked: Date;
}

export interface Subscriber {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  telegramChatId?: string;
  notificationMethod: 'email' | 'sms' | 'telegram';
  isActive: boolean;
  partySize: number;
  preferredSessions: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CheckLog {
  id: number;
  checkedAt: Date;
  datesChecked: string[];
  slotsFound: number;
  slotsData: AvailableSlot[] | null;
  executionTimeMs: number;
  errorMessage?: string;
}

export interface AddSubscriberInput {
  name: string;
  email?: string;
  phone?: string;
  telegramChatId?: string;
  notificationMethod: 'email' | 'sms' | 'telegram';
  partySize?: number;
  preferredSessions?: string[];
}

export interface UpdateSubscriberInput {
  name?: string;
  email?: string;
  phone?: string;
  telegramChatId?: string;
  notificationMethod?: 'email' | 'sms' | 'telegram';
  isActive?: boolean;
  partySize?: number;
  preferredSessions?: string[];
}

// UMAI API Response Types
export interface UmaiApiResponse {
  date: string;
  closed: boolean;
  no_slots: boolean;
  pacings?: UmaiPacing[];
}

export interface UmaiCalendarResponse {
  [date: string]: {
    is_open: boolean;
    fully_reserved: boolean;
    within_min_advance: boolean;
    within_max_advance: boolean;
    no_availability: boolean;
  };
}

export interface UmaiPacing {
  time: string;
  name: string;
  guests_limit: number;
  rules: UmaiRule[];
}

export interface UmaiRule {
  online: boolean;
  is_enabled: boolean;
}

// Database Row Types
export interface UmaiCheckLogRow {
  id: number;
  checked_at: Date;
  dates_checked: string[];
  slots_found: number;
  slots_data: any;
  execution_time_ms: number;
  error_message: string | null;
}

export interface UmaiSubscriberRow {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  telegram_chat_id: string | null;
  notification_method: string;
  is_active: boolean;
  party_size: number;
  preferred_sessions: string[];
  created_at: Date;
  updated_at: Date;
}

export interface UmaiNotificationRow {
  id: number;
  subscriber_id: number;
  slot_date: Date;
  slot_time: string;
  session_name: string;
  sent_at: Date;
  notification_method: string;
  status: string;
}

export interface UmaiMonitoredDateRow {
  id: number;
  date: Date;
  status: string;
  last_checked: Date;
  slots_data: any;
}
