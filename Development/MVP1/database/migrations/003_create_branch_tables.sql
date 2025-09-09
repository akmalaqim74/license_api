-- Migration: Create branch and table management tables
-- Description: Create branches and their table configurations

-- Create branch table
CREATE TABLE dt_branch (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    address VARCHAR(500) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    opening_hours_data JSONB NOT NULL DEFAULT '{}',
    timezone VARCHAR(50) DEFAULT 'Asia/Kuala_Lumpur',
    is_active BOOLEAN DEFAULT TRUE,
    supports_pickup BOOLEAN DEFAULT TRUE,
    supports_reservations BOOLEAN DEFAULT TRUE,
    supports_delivery BOOLEAN DEFAULT FALSE,
    max_reservation_days INTEGER DEFAULT 7,
    max_party_size INTEGER DEFAULT 12,
    reservation_duration_minutes INTEGER DEFAULT 120,
    advance_booking_hours INTEGER DEFAULT 2,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create branch table (physical tables in restaurant)
CREATE TABLE dt_branch_table (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_guid UUID NOT NULL,
    table_number VARCHAR(10) NOT NULL,
    capacity INTEGER NOT NULL,
    min_capacity INTEGER DEFAULT 1,
    qr_code VARCHAR(255) UNIQUE NOT NULL,
    status_id INTEGER,
    position_x INTEGER DEFAULT 0, -- For floor plan layout
    position_y INTEGER DEFAULT 0, -- For floor plan layout
    table_type VARCHAR(50) DEFAULT 'regular', -- 'regular', 'booth', 'outdoor', 'private'
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE,
    UNIQUE(branch_guid, table_number)
);

-- Create branch operating hours table for detailed scheduling
CREATE TABLE dt_branch_operating_hours (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_guid UUID NOT NULL,
    day_of_week INTEGER NOT NULL, -- 0=Sunday, 1=Monday, ..., 6=Saturday
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    is_closed BOOLEAN DEFAULT FALSE,
    break_start_time TIME,
    break_end_time TIME,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(branch_guid, day_of_week)
);

-- Create branch special hours table for holidays/special events
CREATE TABLE dt_branch_special_hours (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_guid UUID NOT NULL,
    date DATE NOT NULL,
    open_time TIME,
    close_time TIME,
    is_closed BOOLEAN DEFAULT FALSE,
    reason VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(branch_guid, date)
);

-- Create indexes for branch tables (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE INDEX ix_dt_branch_code ON dt_branch(code);
-- CREATE INDEX ix_dt_branch_city_state ON dt_branch(city, state);
-- CREATE INDEX ix_dt_branch_latitude_longitude ON dt_branch(latitude, longitude);
-- CREATE INDEX ix_dt_branch_is_active ON dt_branch(is_active);
-- CREATE INDEX ix_dt_branch_supports_pickup ON dt_branch(supports_pickup);
-- CREATE INDEX ix_dt_branch_supports_reservations ON dt_branch(supports_reservations);

-- CREATE INDEX ix_dt_branch_table_branch_guid ON dt_branch_table(branch_guid);
-- CREATE INDEX ix_dt_branch_table_status_id ON dt_branch_table(status_id);
-- CREATE INDEX ix_dt_branch_table_capacity ON dt_branch_table(capacity);
-- CREATE INDEX ix_dt_branch_table_qr_code ON dt_branch_table(qr_code);

-- CREATE INDEX ix_dt_branch_operating_hours_branch_guid ON dt_branch_operating_hours(branch_guid);
-- CREATE INDEX ix_dt_branch_operating_hours_day_of_week ON dt_branch_operating_hours(day_of_week);

-- CREATE INDEX ix_dt_branch_special_hours_branch_guid ON dt_branch_special_hours(branch_guid);
-- CREATE INDEX ix_dt_branch_special_hours_date ON dt_branch_special_hours(date);

-- Create triggers for updated_at (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE TRIGGER update_dt_branch_updated_at BEFORE UPDATE ON dt_branch FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_branch_table_updated_at BEFORE UPDATE ON dt_branch_table FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE TRIGGER update_dt_branch_operating_hours_updated_at BEFORE UPDATE ON dt_branch_operating_hours FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();