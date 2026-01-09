-- UMAI Restaurant Slot Monitor Database Schema
-- Run this in your Supabase SQL editor

-- Table: umai_check_logs
-- Stores history of all slot checks performed
CREATE TABLE IF NOT EXISTS umai_check_logs (
  id SERIAL PRIMARY KEY,
  checked_at TIMESTAMP DEFAULT NOW(),
  dates_checked TEXT[],
  slots_found INTEGER DEFAULT 0,
  slots_data JSONB,
  execution_time_ms INTEGER,
  error_message TEXT NULL
);

-- Index for performance on date queries
CREATE INDEX IF NOT EXISTS idx_umai_check_logs_checked_at ON umai_check_logs(checked_at DESC);

-- Table: umai_subscribers
-- Stores information about users who want to be notified
CREATE TABLE IF NOT EXISTS umai_subscribers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(20) NULL,
  telegram_chat_id VARCHAR(50) NULL,
  notification_method VARCHAR(20) DEFAULT 'email',
  is_active BOOLEAN DEFAULT true,
  party_size INTEGER DEFAULT 2,
  preferred_sessions TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Constraint: at least one contact method must be provided
ALTER TABLE umai_subscribers
ADD CONSTRAINT check_contact_method
CHECK (
  (email IS NOT NULL) OR
  (phone IS NOT NULL) OR
  (telegram_chat_id IS NOT NULL)
);

-- Index for active subscribers lookup
CREATE INDEX IF NOT EXISTS idx_umai_subscribers_active ON umai_subscribers(is_active) WHERE is_active = true;

-- Table: umai_notifications_sent
-- Tracks all notifications sent to prevent duplicates
CREATE TABLE IF NOT EXISTS umai_notifications_sent (
  id SERIAL PRIMARY KEY,
  subscriber_id INTEGER REFERENCES umai_subscribers(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  slot_time VARCHAR(10) NOT NULL,
  session_name VARCHAR(50) NOT NULL,
  sent_at TIMESTAMP DEFAULT NOW(),
  notification_method VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'sent'
);

-- Composite index for duplicate check
CREATE INDEX IF NOT EXISTS idx_umai_notifications_unique
ON umai_notifications_sent(subscriber_id, slot_date, slot_time);

-- Index for date-based queries
CREATE INDEX IF NOT EXISTS idx_umai_notifications_sent_date ON umai_notifications_sent(sent_at DESC);

-- Table: umai_monitored_dates
-- Tracks which dates are currently being monitored and their status
CREATE TABLE IF NOT EXISTS umai_monitored_dates (
  id SERIAL PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  status VARCHAR(20) NOT NULL,
  last_checked TIMESTAMP DEFAULT NOW(),
  slots_data JSONB NULL
);

-- Index for date lookup
CREATE INDEX IF NOT EXISTS idx_umai_monitored_dates_date ON umai_monitored_dates(date);
CREATE INDEX IF NOT EXISTS idx_umai_monitored_dates_status ON umai_monitored_dates(status);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_umai_subscribers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at on umai_subscribers
DROP TRIGGER IF EXISTS trigger_update_umai_subscribers_updated_at ON umai_subscribers;
CREATE TRIGGER trigger_update_umai_subscribers_updated_at
BEFORE UPDATE ON umai_subscribers
FOR EACH ROW
EXECUTE FUNCTION update_umai_subscribers_updated_at();

-- Comments for documentation
COMMENT ON TABLE umai_check_logs IS 'Stores history of all UMAI API slot checks';
COMMENT ON TABLE umai_subscribers IS 'Users subscribed to slot availability notifications';
COMMENT ON TABLE umai_notifications_sent IS 'Log of all notifications sent to subscribers';
COMMENT ON TABLE umai_monitored_dates IS 'Dates currently being monitored for slot availability';

COMMENT ON COLUMN umai_subscribers.notification_method IS 'Preferred notification method: email, sms, or telegram';
COMMENT ON COLUMN umai_subscribers.preferred_sessions IS 'Array of preferred session names, empty array means all sessions';
COMMENT ON COLUMN umai_notifications_sent.status IS 'Notification status: sent, failed, or delivered';
COMMENT ON COLUMN umai_monitored_dates.status IS 'Date status: closed, open_no_slots, or open_has_slots';
