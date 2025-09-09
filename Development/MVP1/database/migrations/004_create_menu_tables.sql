-- Migration: Create menu management tables
-- Description: Create menu items and branch-specific availability

-- Create menu item table
CREATE TABLE dt_menu_item (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_category_id INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    ingredients TEXT[] DEFAULT '{}',
    allergens TEXT[] DEFAULT '{}',
    price DECIMAL(10, 2) NOT NULL,
    cost_price DECIMAL(10, 2),
    images TEXT[] DEFAULT '{}',
    is_available BOOLEAN DEFAULT TRUE,
    is_popular BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    preparation_time INTEGER DEFAULT 15, -- minutes
    calories INTEGER,
    spice_level INTEGER DEFAULT 0, -- 0-5 scale
    dietary_tags TEXT[] DEFAULT '{}', -- 'vegetarian', 'vegan', 'halal', 'gluten-free', etc.
    customization_data JSONB DEFAULT '{}',
    nutritional_info JSONB DEFAULT '{}',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create branch-specific menu item availability and pricing
CREATE TABLE dt_branch_menu_item (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_guid UUID NOT NULL,
    menu_item_guid UUID NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    price_override DECIMAL(10, 2),
    estimated_prep_time INTEGER, -- Override preparation time for this branch
    daily_limit INTEGER, -- Daily quantity limit
    current_count INTEGER DEFAULT 0, -- Current daily count
    last_count_reset DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE,
    UNIQUE(branch_guid, menu_item_guid)
);

-- Create menu item variants table (for sizes, options, etc.)
CREATE TABLE dt_menu_item_variant (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_item_guid UUID NOT NULL,
    name VARCHAR(100) NOT NULL, -- 'Small', 'Medium', 'Large', 'Extra Spicy', etc.
    type VARCHAR(50) NOT NULL, -- 'size', 'spice', 'preparation', etc.
    price_modifier DECIMAL(10, 2) DEFAULT 0.00, -- Additional cost
    is_default BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create menu item reviews/ratings table
CREATE TABLE dt_menu_item_review (
    guid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_item_guid UUID NOT NULL,
    user_guid UUID,
    order_guid UUID, -- Will reference dt_order(guid) when created
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Create indexes for menu tables (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE INDEX ix_dt_menu_item_menu_category_id ON dt_menu_item(menu_category_id);
-- CREATE INDEX ix_dt_menu_item_slug ON dt_menu_item(slug);
-- CREATE INDEX ix_dt_menu_item_is_available ON dt_menu_item(is_available);
-- CREATE INDEX ix_dt_menu_item_is_popular ON dt_menu_item(is_popular);
-- CREATE INDEX ix_dt_menu_item_is_new ON dt_menu_item(is_new);
-- CREATE INDEX ix_dt_menu_item_price ON dt_menu_item(price);
-- CREATE INDEX ix_dt_menu_item_spice_level ON dt_menu_item(spice_level);
-- CREATE INDEX ix_dt_menu_item_dietary_tags ON dt_menu_item USING GIN(dietary_tags);
-- CREATE INDEX ix_dt_menu_item_sort_order ON dt_menu_item(sort_order);

-- CREATE INDEX ix_dt_branch_menu_item_branch_guid ON dt_branch_menu_item(branch_guid);
-- CREATE INDEX ix_dt_branch_menu_item_menu_item_guid ON dt_branch_menu_item(menu_item_guid);
-- CREATE INDEX ix_dt_branch_menu_item_is_available ON dt_branch_menu_item(is_available);

-- CREATE INDEX ix_dt_menu_item_variant_menu_item_guid ON dt_menu_item_variant(menu_item_guid);
-- CREATE INDEX ix_dt_menu_item_variant_type ON dt_menu_item_variant(type);

-- CREATE INDEX ix_dt_menu_item_review_menu_item_guid ON dt_menu_item_review(menu_item_guid);
-- CREATE INDEX ix_dt_menu_item_review_user_guid ON dt_menu_item_review(user_guid);
-- CREATE INDEX ix_dt_menu_item_review_rating ON dt_menu_item_review(rating);

-- Add foreign key constraint for user favorites (now that menu_item table exists) (COMMENTED OUT FOR DEVELOPMENT)
-- ALTER TABLE dt_user_favorite 
-- ADD CONSTRAINT fk_dt_user_favorite_menu_item_guid 
-- FOREIGN KEY (menu_item_guid) REFERENCES dt_menu_item(guid) ON DELETE CASCADE;

-- Create triggers for updated_at (COMMENTED OUT FOR DEVELOPMENT)
-- CREATE TRIGGER update_dt_menu_item_updated_at BEFORE UPDATE ON dt_menu_item FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_branch_menu_item_updated_at BEFORE UPDATE ON dt_branch_menu_item FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_menu_item_variant_updated_at BEFORE UPDATE ON dt_menu_item_variant FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_dt_menu_item_review_updated_at BEFORE UPDATE ON dt_menu_item_review FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();