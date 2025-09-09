-- Migration: Create order management tables
-- Description: Create orders, order items, and cart functionality

-- Create cart table for persistent cart storage
CREATE TABLE dt_cart (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_guid UUID,
    session_id VARCHAR(255), -- For guest users
    branch_guid UUID,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create cart items table
CREATE TABLE dt_cart_item (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cart_guid UUID NOT NULL,
    menu_item_guid UUID NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL,
    customization_data JSONB DEFAULT '{}',
    special_instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create order table
CREATE TABLE dt_order (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(20) UNIQUE NOT NULL,
    user_guid UUID,
    branch_guid UUID NOT NULL,
    branch_table_guid UUID,
    order_type VARCHAR(20) NOT NULL CHECK (order_type IN ('pickup', 'dine_in')),
    status_id INTEGER,
    subtotal DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    service_charge DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'pending',
    payment_id VARCHAR(255),
    payment_data JSONB DEFAULT '{}',
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    pickup_time TIMESTAMP WITH TIME ZONE,
    special_instructions TEXT,
    promo_code VARCHAR(50),
    promo_discount DECIMAL(10, 2) DEFAULT 0.00,
    estimated_ready_time TIMESTAMP WITH TIME ZONE,
    actual_ready_time TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    refund_amount DECIMAL(10, 2) DEFAULT 0.00,
    refund_status VARCHAR(20) DEFAULT 'none',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create order items table
CREATE TABLE dt_order_item (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_guid UUID NOT NULL,
    menu_item_guid UUID NOT NULL,
    menu_item_name VARCHAR(255) NOT NULL, -- Snapshot of item name at time of order
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    customization_data JSONB DEFAULT '{}',
    special_instructions TEXT,
    preparation_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create order status history table for tracking
CREATE TABLE dt_order_status_history (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_guid UUID NOT NULL,
    status_id INTEGER NOT NULL,
    changed_by_user_guid UUID,
    notes TEXT,
    estimated_time TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create promo codes table
CREATE TABLE dt_promo_code (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount')),
    discount_value DECIMAL(10, 2) NOT NULL,
    minimum_order_amount DECIMAL(10, 2) DEFAULT 0.00,
    maximum_discount_amount DECIMAL(10, 2),
    usage_limit INTEGER,
    usage_count INTEGER DEFAULT 0,
    user_usage_limit INTEGER DEFAULT 1,
    valid_from TIMESTAMP WITH TIME ZONE NOT NULL,
    valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    applicable_branches UUID[], -- Array of branch GUIDs, empty means all branches
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create promo code usage tracking
CREATE TABLE dt_promo_code_usage (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    promo_code_guid UUID NOT NULL,
    user_guid UUID,
    order_guid UUID NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(promo_code_guid, order_guid)
);

-- Create indexes for order tables (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE INDEX ix_dt_cart_user_guid ON dt_cart(user_guid);
-- CREATE INDEX ix_dt_cart_session_id ON dt_cart(session_id);
-- CREATE INDEX ix_dt_cart_expires_at ON dt_cart(expires_at);

-- CREATE INDEX ix_dt_cart_item_cart_guid ON dt_cart_item(cart_guid);
-- CREATE INDEX ix_dt_cart_item_menu_item_guid ON dt_cart_item(menu_item_guid);

-- CREATE INDEX ix_dt_order_order_number ON dt_order(order_number);
-- CREATE INDEX ix_dt_order_user_guid ON dt_order(user_guid);
-- CREATE INDEX ix_dt_order_branch_guid ON dt_order(branch_guid);
-- CREATE INDEX ix_dt_order_status_id ON dt_order(status_id);
-- CREATE INDEX ix_dt_order_payment_status ON dt_order(payment_status);
-- CREATE INDEX ix_dt_order_pickup_time ON dt_order(pickup_time);
-- CREATE INDEX ix_dt_order_created_at ON dt_order(created_at);
-- CREATE INDEX ix_dt_order_user_guid_status_created_at ON dt_order(user_guid, status_id, created_at);

-- CREATE INDEX ix_dt_order_item_order_guid ON dt_order_item(order_guid);
-- CREATE INDEX ix_dt_order_item_menu_item_guid ON dt_order_item(menu_item_guid);

-- CREATE INDEX ix_dt_order_status_history_order_guid ON dt_order_status_history(order_guid);
-- CREATE INDEX ix_dt_order_status_history_status_id ON dt_order_status_history(status_id);
-- CREATE INDEX ix_dt_order_status_history_created_at ON dt_order_status_history(created_at);

-- CREATE INDEX ix_dt_promo_code_code ON dt_promo_code(code);
-- CREATE INDEX ix_dt_promo_code_valid_from_until ON dt_promo_code(valid_from, valid_until);
-- CREATE INDEX ix_dt_promo_code_is_active ON dt_promo_code(is_active);

-- CREATE INDEX ix_dt_promo_code_usage_promo_code_guid ON dt_promo_code_usage(promo_code_guid);
-- CREATE INDEX ix_dt_promo_code_usage_user_guid ON dt_promo_code_usage(user_guid);

-- Add foreign key constraint for order reviews (now that order table exists) (COMMENTED OUT FOR DEVELOPMENT)
-- ALTER TABLE dt_menu_item_review 
-- ADD CONSTRAINT fk_dt_menu_item_review_order_guid 
-- FOREIGN KEY (order_guid) REFERENCES dt_order(guid) ON DELETE SET NULL;

-- Create triggers for updated_at (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE TRIGGER update_dt_cart_updated_at BEFORE UPDATE ON dt_cart FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_cart_item_updated_at BEFORE UPDATE ON dt_cart_item FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_order_updated_at BEFORE UPDATE ON dt_order FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_promo_code_updated_at BEFORE UPDATE ON dt_promo_code FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to generate order numbers (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE OR REPLACE FUNCTION generate_order_number()
-- RETURNS TEXT AS $$
-- DECLARE
--     new_number TEXT;
--     counter INTEGER;
-- BEGIN
--     -- Get today's date in YYYYMMDD format
--     SELECT TO_CHAR(NOW(), 'YYYYMMDD') INTO new_number;
--     
--     -- Get count of orders today + 1
--     SELECT COUNT(*) + 1 INTO counter
--     FROM dt_order 
--     WHERE DATE(created_at) = CURRENT_DATE;
--     
--     -- Combine date with 4-digit counter
--     new_number := new_number || LPAD(counter::TEXT, 4, '0');
--     
--     RETURN new_number;
-- END;
-- $$ LANGUAGE plpgsql;

-- Create trigger to auto-generate order numbers (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE OR REPLACE FUNCTION set_order_number()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
--         NEW.order_number := generate_order_number();
--     END IF;
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- CREATE TRIGGER set_order_number_trigger 
--     BEFORE INSERT ON dt_order 
--     FOR EACH ROW 
--     EXECUTE FUNCTION set_order_number();