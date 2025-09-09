-- Migration: Create user-related tables
-- Description: Create user accounts, addresses, and payment methods tables

-- Create user table
CREATE TABLE dt_user (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    profile_picture_url TEXT,
    is_email_verified BOOLEAN DEFAULT FALSE,
    is_phone_verified BOOLEAN DEFAULT FALSE,
    status_id INTEGER,
    preferences_data JSONB DEFAULT '{}',
    token_version INTEGER DEFAULT 0,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create user address table
CREATE TABLE dt_user_address (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID NOT NULL,
    label VARCHAR(50) NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    country VARCHAR(50) DEFAULT 'Malaysia',
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create user payment method table
CREATE TABLE dt_user_payment_method (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'card', 'ewallet', 'fpx'
    provider VARCHAR(50) NOT NULL, -- 'stripe', 'touchngo', 'grabpay', etc.
    token VARCHAR(255) NOT NULL,
    last_four VARCHAR(4),
    brand VARCHAR(20),
    expiry_month INTEGER,
    expiry_year INTEGER,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create user favorites table
CREATE TABLE dt_user_favorite (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID NOT NULL,
    menu_item_guid UUID NOT NULL, -- Will reference dt_menu_item(guid) when created
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create biometric authentication table
CREATE TABLE dt_user_biometric (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID NOT NULL,
    device_id VARCHAR(255) NOT NULL,
    biometric_token VARCHAR(500) NOT NULL,
    device_info JSONB,
    last_used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(user_guid, device_id)
);

-- Create phone verification table
CREATE TABLE dt_phone_verification (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(20) NOT NULL,
    verification_code VARCHAR(10) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for user tables (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE UNIQUE INDEX uk_dt_user_email ON dt_user(email) WHERE is_deleted = FALSE;
-- CREATE UNIQUE INDEX uk_dt_user_phone_number ON dt_user(phone_number) WHERE is_deleted = FALSE;
-- CREATE INDEX ix_dt_user_status_id ON dt_user(status_id);
-- CREATE INDEX ix_dt_user_created_at ON dt_user(created_at);

-- CREATE INDEX ix_dt_user_address_user_guid ON dt_user_address(user_guid);
-- CREATE INDEX ix_dt_user_address_is_default ON dt_user_address(user_guid, is_default);

-- CREATE INDEX ix_dt_user_payment_method_user_guid ON dt_user_payment_method(user_guid);
-- CREATE INDEX ix_dt_user_payment_method_is_default ON dt_user_payment_method(user_guid, is_default);

-- CREATE UNIQUE INDEX uk_dt_user_favorite_user_menu_item ON dt_user_favorite(user_guid, menu_item_guid) WHERE is_deleted = FALSE;

-- CREATE INDEX ix_dt_user_biometric_user_guid ON dt_user_biometric(user_guid);
-- CREATE INDEX ix_dt_user_biometric_device_id ON dt_user_biometric(device_id);

-- CREATE INDEX ix_dt_phone_verification_phone_number ON dt_phone_verification(phone_number);
-- CREATE INDEX ix_dt_phone_verification_expires_at ON dt_phone_verification(expires_at);

-- Create function to update updated_at timestamp (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE OR REPLACE FUNCTION update_updated_at_column()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     NEW.updated_at = NOW();
--     RETURN NEW;
-- END;
-- $$ language 'plpgsql';

-- Create user notification preferences table
CREATE TABLE dt_user_notification_preferences (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID NOT NULL,
    push_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT TRUE,
    email_enabled BOOLEAN DEFAULT TRUE,
    order_updates BOOLEAN DEFAULT TRUE,
    reservation_reminders BOOLEAN DEFAULT TRUE,
    promotional_offers BOOLEAN DEFAULT FALSE,
    system_alerts BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_guid)
);

-- Create user device tokens table for push notifications
CREATE TABLE dt_user_device_token (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID NOT NULL,
    token VARCHAR(500) NOT NULL,
    platform VARCHAR(20) NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    device_id VARCHAR(255) NOT NULL,
    device_info JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_guid, device_id)
);

-- Create notification history table
CREATE TABLE dt_notification_history (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID NOT NULL,
    notification_type VARCHAR(50) NOT NULL, -- 'push', 'sms', 'email'
    channel VARCHAR(50) NOT NULL, -- 'order_update', 'reservation_reminder', 'promotional', etc.
    title VARCHAR(255),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'sent', -- 'sent', 'failed', 'delivered', 'read'
    external_id VARCHAR(255), -- FCM message ID, Twilio SID, etc.
    metadata JSONB,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    delivered_at TIMESTAMP WITH TIME ZONE,
    read_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for notification tables (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE INDEX ix_dt_user_notification_preferences_user_guid ON dt_user_notification_preferences(user_guid);

-- CREATE INDEX ix_dt_user_device_token_user_guid ON dt_user_device_token(user_guid);
-- CREATE INDEX ix_dt_user_device_token_token ON dt_user_device_token(token);
-- CREATE INDEX ix_dt_user_device_token_is_active ON dt_user_device_token(is_active);

-- CREATE INDEX ix_dt_notification_history_user_guid ON dt_notification_history(user_guid);
-- CREATE INDEX ix_dt_notification_history_type_channel ON dt_notification_history(notification_type, channel);
-- CREATE INDEX ix_dt_notification_history_sent_at ON dt_notification_history(sent_at);
-- CREATE INDEX ix_dt_notification_history_status ON dt_notification_history(status);

-- Create triggers for updated_at (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE TRIGGER update_dt_user_updated_at BEFORE UPDATE ON dt_user FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_user_address_updated_at BEFORE UPDATE ON dt_user_address FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_user_payment_method_updated_at BEFORE UPDATE ON dt_user_payment_method FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_user_biometric_updated_at BEFORE UPDATE ON dt_user_biometric FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_user_notification_preferences_updated_at BEFORE UPDATE ON dt_user_notification_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_user_device_token_updated_at BEFORE UPDATE ON dt_user_device_token FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();