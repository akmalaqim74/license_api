-- Migration: Create lookup tables
-- Description: Create all lookup tables for reference data

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create status lookup table
CREATE TABLE lt_status (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL, -- 'order', 'reservation', 'user', 'table'
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(category, code)
);

-- Create menu category lookup table
CREATE TABLE lt_menu_category (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    image_url TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create indexes for lookup tables (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE INDEX ix_lt_status_category ON lt_status(category);
-- CREATE INDEX ix_lt_status_code ON lt_status(code);
-- CREATE INDEX ix_lt_menu_category_slug ON lt_menu_category(slug);
-- CREATE INDEX ix_lt_menu_category_sort_order ON lt_menu_category(sort_order);

-- Insert default status values
INSERT INTO lt_status (category, code, name, description, sort_order) VALUES
-- Order statuses
('order', 'pending', 'Pending', 'Order has been placed and is awaiting confirmation', 1),
('order', 'confirmed', 'Confirmed', 'Order has been confirmed by the restaurant', 2),
('order', 'preparing', 'Preparing', 'Order is being prepared in the kitchen', 3),
('order', 'ready', 'Ready for Pickup', 'Order is ready for customer pickup', 4),
('order', 'completed', 'Completed', 'Order has been completed and picked up', 5),
('order', 'cancelled', 'Cancelled', 'Order has been cancelled', 6),

-- Reservation statuses
('reservation', 'confirmed', 'Confirmed', 'Reservation has been confirmed', 1),
('reservation', 'checked_in', 'Checked In', 'Customer has checked in for their reservation', 2),
('reservation', 'completed', 'Completed', 'Reservation has been completed', 3),
('reservation', 'cancelled', 'Cancelled', 'Reservation has been cancelled', 4),
('reservation', 'no_show', 'No Show', 'Customer did not show up for reservation', 5),

-- User statuses
('user', 'active', 'Active', 'User account is active', 1),
('user', 'inactive', 'Inactive', 'User account is inactive', 2),
('user', 'suspended', 'Suspended', 'User account is suspended', 3),

-- Table statuses
('table', 'available', 'Available', 'Table is available for reservation', 1),
('table', 'occupied', 'Occupied', 'Table is currently occupied', 2),
('table', 'reserved', 'Reserved', 'Table is reserved for a future time', 3),
('table', 'maintenance', 'Under Maintenance', 'Table is under maintenance', 4);

-- Insert default menu categories
INSERT INTO lt_menu_category (name, slug, description, sort_order) VALUES
('Appetizers', 'appetizers', 'Start your meal with our delicious appetizers', 1),
('Main Courses', 'main-courses', 'Hearty main dishes to satisfy your hunger', 2),
('Rice & Noodles', 'rice-noodles', 'Traditional Malaysian rice and noodle dishes', 3),
('Soups', 'soups', 'Warm and comforting soup selections', 4),
('Beverages', 'beverages', 'Refreshing drinks and traditional beverages', 5),
('Desserts', 'desserts', 'Sweet treats to end your meal', 6),
('Vegetarian', 'vegetarian', 'Plant-based options for vegetarian diners', 7),
('Halal', 'halal', 'Certified halal dishes', 8);