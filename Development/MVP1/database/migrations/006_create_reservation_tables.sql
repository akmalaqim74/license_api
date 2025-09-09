-- Migration: Create reservation management tables
-- Description: Create reservations and related functionality

-- Create reservation table
CREATE TABLE dt_reservation (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_number VARCHAR(20) UNIQUE NOT NULL,
    user_guid UUID,
    branch_guid UUID NOT NULL,
    branch_table_guid UUID NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    party_size INTEGER NOT NULL CHECK (party_size > 0),
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    duration_minutes INTEGER DEFAULT 120 CHECK (duration_minutes > 0),
    status_id INTEGER,
    special_requests TEXT,
    qr_code VARCHAR(255) UNIQUE NOT NULL,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    no_show_at TIMESTAMP WITH TIME ZONE,
    reminder_24h_sent BOOLEAN DEFAULT FALSE,
    reminder_2h_sent BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create reservation status history table
CREATE TABLE dt_reservation_status_history (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_guid UUID NOT NULL,
    status_id INTEGER NOT NULL,
    changed_by_user_guid UUID,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table availability blocking table (for maintenance, events, etc.)
CREATE TABLE dt_table_availability_block (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_table_guid UUID NOT NULL,
    start_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    end_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    reason VARCHAR(255) NOT NULL,
    block_type VARCHAR(50) DEFAULT 'maintenance', -- 'maintenance', 'event', 'cleaning', etc.
    notes TEXT,
    created_by_user_guid UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE,
    CHECK (end_datetime > start_datetime)
);

-- Create reservation waitlist table
CREATE TABLE dt_reservation_waitlist (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID,
    branch_guid UUID NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    party_size INTEGER NOT NULL CHECK (party_size > 0),
    preferred_date DATE NOT NULL,
    preferred_time TIME NOT NULL,
    flexible_time BOOLEAN DEFAULT TRUE,
    flexible_date BOOLEAN DEFAULT FALSE,
    special_requests TEXT,
    status VARCHAR(20) DEFAULT 'waiting', -- 'waiting', 'notified', 'converted', 'expired'
    notified_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create indexes for reservation tables (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE INDEX ix_dt_reservation_reservation_number ON dt_reservation(reservation_number);
-- CREATE INDEX ix_dt_reservation_user_guid ON dt_reservation(user_guid);
-- CREATE INDEX ix_dt_reservation_branch_guid ON dt_reservation(branch_guid);
-- CREATE INDEX ix_dt_reservation_branch_table_guid ON dt_reservation(branch_table_guid);
-- CREATE INDEX ix_dt_reservation_status_id ON dt_reservation(status_id);
-- CREATE INDEX ix_dt_reservation_date_time ON dt_reservation(reservation_date, reservation_time);
-- CREATE INDEX ix_dt_reservation_branch_guid_date ON dt_reservation(branch_guid, reservation_date);
-- CREATE INDEX ix_dt_reservation_qr_code ON dt_reservation(qr_code);
-- CREATE INDEX ix_dt_reservation_created_at ON dt_reservation(created_at);

-- CREATE INDEX ix_dt_reservation_status_history_reservation_guid ON dt_reservation_status_history(reservation_guid);
-- CREATE INDEX ix_dt_reservation_status_history_status_id ON dt_reservation_status_history(status_id);
-- CREATE INDEX ix_dt_reservation_status_history_created_at ON dt_reservation_status_history(created_at);

-- CREATE INDEX ix_dt_table_availability_block_branch_table_guid ON dt_table_availability_block(branch_table_guid);
-- CREATE INDEX ix_dt_table_availability_block_start_end ON dt_table_availability_block(start_datetime, end_datetime);
-- CREATE INDEX ix_dt_table_availability_block_block_type ON dt_table_availability_block(block_type);

-- CREATE INDEX ix_dt_reservation_waitlist_branch_guid ON dt_reservation_waitlist(branch_guid);
-- CREATE INDEX ix_dt_reservation_waitlist_preferred_date ON dt_reservation_waitlist(preferred_date);
-- CREATE INDEX ix_dt_reservation_waitlist_status ON dt_reservation_waitlist(status);
-- CREATE INDEX ix_dt_reservation_waitlist_expires_at ON dt_reservation_waitlist(expires_at);

-- Create triggers for updated_at (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE TRIGGER update_dt_reservation_updated_at BEFORE UPDATE ON dt_reservation FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_table_availability_block_updated_at BEFORE UPDATE ON dt_table_availability_block FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_reservation_waitlist_updated_at BEFORE UPDATE ON dt_reservation_waitlist FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to generate reservation numbers (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE OR REPLACE FUNCTION generate_reservation_number()
-- RETURNS TEXT AS $$
-- DECLARE
--     new_number TEXT;
--     counter INTEGER;
-- BEGIN
--     -- Get today's date in YYYYMMDD format
--     SELECT TO_CHAR(NOW(), 'YYYYMMDD') INTO new_number;
--     
--     -- Get count of reservations today + 1
--     SELECT COUNT(*) + 1 INTO counter
--     FROM dt_reservation 
--     WHERE DATE(created_at) = CURRENT_DATE;
--     
--     -- Combine date with 4-digit counter, prefix with 'R'
--     new_number := 'R' || new_number || LPAD(counter::TEXT, 3, '0');
--     
--     RETURN new_number;
-- END;
-- $$ LANGUAGE plpgsql;

-- Create function to generate QR codes (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE OR REPLACE FUNCTION generate_qr_code()
-- RETURNS TEXT AS $$
-- DECLARE
--     qr_code TEXT;
-- BEGIN
--     -- Generate a random QR code (in production, this would be more sophisticated)
--     qr_code := 'QR' || TO_CHAR(NOW(), 'YYYYMMDDHH24MISS') || LPAD(FLOOR(RANDOM() * 1000)::TEXT, 3, '0');
--     RETURN qr_code;
-- END;
-- $$ LANGUAGE plpgsql;

-- Create trigger to auto-generate reservation numbers and QR codes (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE OR REPLACE FUNCTION set_reservation_defaults()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     IF NEW.reservation_number IS NULL OR NEW.reservation_number = '' THEN
--         NEW.reservation_number := generate_reservation_number();
--     END IF;
--     
--     IF NEW.qr_code IS NULL OR NEW.qr_code = '' THEN
--         NEW.qr_code := generate_qr_code();
--     END IF;
--     
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- CREATE TRIGGER set_reservation_defaults_trigger 
--     BEFORE INSERT ON dt_reservation 
--     FOR EACH ROW 
--     EXECUTE FUNCTION set_reservation_defaults();

-- Create function to check table availability (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE OR REPLACE FUNCTION is_table_available(
--     p_table_guid UUID,
--     p_start_time TIMESTAMP WITH TIME ZONE,
--     p_end_time TIMESTAMP WITH TIME ZONE,
--     p_exclude_reservation_guid UUID DEFAULT NULL
-- )
-- RETURNS BOOLEAN AS $$
-- DECLARE
--     conflict_count INTEGER;
-- BEGIN
--     -- Check for existing reservations
--     SELECT COUNT(*) INTO conflict_count
--     FROM dt_reservation r
--     WHERE r.branch_table_guid = p_table_guid
--     AND r.status_id IN (
--         SELECT id FROM lt_status 
--         WHERE category = 'reservation' 
--         AND code IN ('confirmed', 'checked_in')
--     )
--     AND (
--         (r.reservation_date::timestamp + r.reservation_time::interval) < p_end_time
--         AND (r.reservation_date::timestamp + r.reservation_time::interval + (r.duration_minutes || ' minutes')::interval) > p_start_time
--     )
--     AND (p_exclude_reservation_guid IS NULL OR r.guid != p_exclude_reservation_guid)
--     AND r.is_deleted = FALSE;
--     
--     -- Check for availability blocks
--     IF conflict_count = 0 THEN
--         SELECT COUNT(*) INTO conflict_count
--         FROM dt_table_availability_block b
--         WHERE b.branch_table_guid = p_table_guid
--         AND b.start_datetime < p_end_time
--         AND b.end_datetime > p_start_time
--         AND b.is_deleted = FALSE;
--     END IF;
--     
--     RETURN conflict_count = 0;
-- END;
-- $$ LANGUAGE plpgsql;