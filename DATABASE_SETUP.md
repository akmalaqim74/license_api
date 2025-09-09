# Database Setup & Seeding Guide

## Prerequisites

1. **Supabase Account**: Create account at [supabase.com](https://supabase.com)
2. **Database Access**: Ensure you have the connection details from Supabase

## Database Tables Required

Based on the code analysis, you need these tables in your Supabase database:

### Data Tables (dt_*)
```sql
-- Users table
CREATE TABLE dt_user (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    profile_picture_url TEXT,
    is_email_verified BOOLEAN DEFAULT FALSE,
    is_phone_verified BOOLEAN DEFAULT FALSE,
    preferences_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Branches table
CREATE TABLE dt_branch (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    country VARCHAR(50) DEFAULT 'Malaysia',
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    opening_hours JSONB,
    features JSONB,
    images JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Branch Tables
CREATE TABLE dt_branch_table (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_guid UUID NOT NULL REFERENCES dt_branch(guid),
    table_number VARCHAR(10) NOT NULL,
    capacity INTEGER NOT NULL,
    location_description TEXT,
    features JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(branch_guid, table_number)
);

-- Menu Items table
CREATE TABLE dt_menu_item (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    menu_category_id INTEGER NOT NULL REFERENCES lt_menu_category(id),
    images JSONB,
    is_available BOOLEAN DEFAULT TRUE,
    is_popular BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT FALSE,
    preparation_time INTEGER DEFAULT 0,
    calories INTEGER,
    spice_level INTEGER DEFAULT 0,
    dietary_tags JSONB,
    customization_options JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Orders table
CREATE TABLE dt_order (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_guid UUID REFERENCES dt_user(guid),
    branch_guid UUID NOT NULL REFERENCES dt_branch(guid),
    branch_table_guid UUID REFERENCES dt_branch_table(guid),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    order_type VARCHAR(20) NOT NULL CHECK (order_type IN ('pickup', 'dine_in')),
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    pickup_time TIMESTAMP WITH TIME ZONE,
    special_instructions TEXT,
    payment_method VARCHAR(50) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    status_id INTEGER NOT NULL DEFAULT 1,
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Order Items table
CREATE TABLE dt_order_item (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_guid UUID NOT NULL REFERENCES dt_order(guid) ON DELETE CASCADE,
    menu_item_guid UUID NOT NULL REFERENCES dt_menu_item(guid),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    customization_data JSONB,
    special_instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reservations table
CREATE TABLE dt_reservation (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_guid UUID REFERENCES dt_user(guid),
    branch_guid UUID NOT NULL REFERENCES dt_branch(guid),
    branch_table_guid UUID NOT NULL REFERENCES dt_branch_table(guid),
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    party_size INTEGER NOT NULL,
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    duration_minutes INTEGER DEFAULT 120,
    reservation_number VARCHAR(50) UNIQUE NOT NULL,
    qr_code VARCHAR(255) UNIQUE NOT NULL,
    status_id INTEGER NOT NULL DEFAULT 1,
    special_requests TEXT,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- User Addresses table
CREATE TABLE dt_user_address (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_guid UUID NOT NULL REFERENCES dt_user(guid),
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

-- User Favorites table
CREATE TABLE dt_user_favorite (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_guid UUID NOT NULL REFERENCES dt_user(guid),
    menu_item_guid UUID NOT NULL REFERENCES dt_menu_item(guid),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE,
    UNIQUE(user_guid, menu_item_guid)
);

-- Phone Verification table
CREATE TABLE dt_phone_verification (
    guid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number VARCHAR(20) NOT NULL,
    verification_code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Lookup Tables (lt_*)
```sql
-- Status lookup table
CREATE TABLE lt_status (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(category, code)
);

-- Menu Category lookup table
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
```

## Indexes for Performance
```sql
-- User indexes
CREATE INDEX idx_user_email ON dt_user(email);
CREATE INDEX idx_user_phone ON dt_user(phone_number);
CREATE INDEX idx_user_deleted ON dt_user(is_deleted);

-- Branch indexes
CREATE INDEX idx_branch_location ON dt_branch(latitude, longitude);
CREATE INDEX idx_branch_city ON dt_branch(city);
CREATE INDEX idx_branch_active ON dt_branch(is_active);

-- Menu item indexes
CREATE INDEX idx_menu_item_category ON dt_menu_item(menu_category_id);
CREATE INDEX idx_menu_item_available ON dt_menu_item(is_available);
CREATE INDEX idx_menu_item_slug ON dt_menu_item(slug);

-- Order indexes
CREATE INDEX idx_order_user ON dt_order(user_guid);
CREATE INDEX idx_order_branch ON dt_order(branch_guid);
CREATE INDEX idx_order_number ON dt_order(order_number);
CREATE INDEX idx_order_status ON dt_order(status_id);
CREATE INDEX idx_order_date ON dt_order(created_at);

-- Order items indexes
CREATE INDEX idx_order_item_order ON dt_order_item(order_guid);
CREATE INDEX idx_order_item_menu ON dt_order_item(menu_item_guid);

-- Reservation indexes
CREATE INDEX idx_reservation_user ON dt_reservation(user_guid);
CREATE INDEX idx_reservation_branch ON dt_reservation(branch_guid);
CREATE INDEX idx_reservation_table ON dt_reservation(branch_table_guid);
CREATE INDEX idx_reservation_date ON dt_reservation(reservation_date);
CREATE INDEX idx_reservation_qr ON dt_reservation(qr_code);

-- Address indexes
CREATE INDEX idx_user_address_user ON dt_user_address(user_guid);
CREATE INDEX idx_user_address_default ON dt_user_address(user_guid, is_default);
CREATE INDEX idx_user_address_location ON dt_user_address(latitude, longitude);

-- Favorites indexes
CREATE INDEX idx_user_favorite_user ON dt_user_favorite(user_guid);
CREATE INDEX idx_user_favorite_item ON dt_user_favorite(menu_item_guid);
```

## Data Seeding

### 1. Automatic Status Seeding

The API includes an endpoint to seed common statuses:

```bash
curl -X POST http://localhost:3000/api/v1/lookup/seed-statuses \
  -H "X-API-Key: your_api_key"
```

This will create:
- **Order Statuses**: pending, confirmed, preparing, ready, completed, cancelled
- **Reservation Statuses**: pending, confirmed, checked_in, seated, completed, cancelled, no_show
- **User Statuses**: active, inactive, suspended, banned
- **Table Statuses**: available, occupied, reserved, out_of_order

### 2. Manual Menu Categories Seeding

```sql
INSERT INTO lt_menu_category (name, slug, description, sort_order) VALUES
('Appetizers', 'appetizers', 'Start your meal with our delicious appetizers', 1),
('Main Courses', 'main-courses', 'Hearty and satisfying main dishes', 2),
('Desserts', 'desserts', 'Sweet treats to end your meal', 3),
('Beverages', 'beverages', 'Refreshing drinks and beverages', 4),
('Salads', 'salads', 'Fresh and healthy salad options', 5),
('Soups', 'soups', 'Warm and comforting soups', 6);
```

### 3. Sample Branch Data

```sql
INSERT INTO dt_branch (name, slug, description, address, city, state, postal_code, phone_number, email, latitude, longitude, opening_hours, is_active) VALUES
('Soru Station KLCC', 'soru-station-klcc', 'Our flagship location in the heart of Kuala Lumpur', 'Level 4, Suria KLCC, 50088 Kuala Lumpur', 'Kuala Lumpur', 'Federal Territory', '50088', '+603-2382-2828', 'klcc@sorustation.com', 3.1579, 101.7115, '{"monday": {"open": "10:00", "close": "22:00"}, "tuesday": {"open": "10:00", "close": "22:00"}, "wednesday": {"open": "10:00", "close": "22:00"}, "thursday": {"open": "10:00", "close": "22:00"}, "friday": {"open": "10:00", "close": "23:00"}, "saturday": {"open": "10:00", "close": "23:00"}, "sunday": {"open": "10:00", "close": "22:00"}}', true),
('Soru Station Mid Valley', 'soru-station-mid-valley', 'Located in the popular Mid Valley Megamall', 'LG-039, Mid Valley Megamall, 59200 Kuala Lumpur', 'Kuala Lumpur', 'Federal Territory', '59200', '+603-2287-3838', 'midvalley@sorustation.com', 3.1176, 101.6765, '{"monday": {"open": "10:00", "close": "22:00"}, "tuesday": {"open": "10:00", "close": "22:00"}, "wednesday": {"open": "10:00", "close": "22:00"}, "thursday": {"open": "10:00", "close": "22:00"}, "friday": {"open": "10:00", "close": "23:00"}, "saturday": {"open": "10:00", "close": "23:00"}, "sunday": {"open": "10:00", "close": "22:00"}}', true);
```

### 4. Sample Tables for Branches

```sql
-- Get branch GUIDs first, then insert tables
INSERT INTO dt_branch_table (branch_guid, table_number, capacity, location_description, is_active)
SELECT 
    guid,
    'T' || generate_series(1, 20)::text,
    CASE 
        WHEN generate_series(1, 20) <= 10 THEN 2
        WHEN generate_series(1, 20) <= 15 THEN 4
        ELSE 6
    END,
    CASE 
        WHEN generate_series(1, 20) <= 5 THEN 'Window seating'
        WHEN generate_series(1, 20) <= 10 THEN 'Main dining area'
        WHEN generate_series(1, 20) <= 15 THEN 'Private section'
        ELSE 'VIP area'
    END,
    true
FROM dt_branch;
```

### 5. Sample Menu Items

```sql
-- Sample menu items (replace category IDs with actual IDs from your database)
INSERT INTO dt_menu_item (name, slug, description, price, menu_category_id, preparation_time, calories, spice_level, is_available, is_popular) VALUES
('Classic Caesar Salad', 'classic-caesar-salad', 'Fresh romaine lettuce with parmesan cheese and croutons', 18.90, 5, 10, 250, 0, true, true),
('Grilled Chicken Burger', 'grilled-chicken-burger', 'Juicy grilled chicken breast with fresh vegetables', 24.90, 2, 15, 580, 1, true, true),
('Chocolate Lava Cake', 'chocolate-lava-cake', 'Warm chocolate cake with molten center', 12.90, 3, 12, 420, 0, true, false),
('Fresh Orange Juice', 'fresh-orange-juice', 'Freshly squeezed orange juice', 8.90, 4, 5, 110, 0, true, false);
```

## Environment Configuration

Create a `.env` file in your project root:

```env
# Database (from Supabase Dashboard)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key

# JWT Secrets (generate strong random strings)
JWT_ACCESS_SECRET=your-super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_GUEST_SECRET=your-super-secret-guest-key-min-32-chars
JWT_RESET_SECRET=your-super-secret-reset-key-min-32-chars

# API Security
API_KEY=your-api-key-for-frontend

# Server Configuration
PORT=3000
NODE_ENV=development

# Optional: Logging
LOG_LEVEL=info
```

## Database Setup Steps

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Copy the URL and anon key

### Step 2: Run Database Scripts
1. Open Supabase SQL Editor
2. Execute the table creation scripts above
3. Execute the index creation scripts
4. Execute the sample data scripts

### Step 3: Configure Environment
1. Create `.env` file with your credentials
2. Generate strong JWT secrets
3. Set your API key for frontend authentication

### Step 4: Test the Setup
1. Start your server: `npm run dev`
2. Test health check: `GET /health-check`
3. Seed statuses: `POST /api/v1/lookup/seed-statuses`
4. Test API endpoints with your API key

## Row Level Security (RLS) - Optional

If you want to enable RLS in Supabase for additional security:

```sql
-- Enable RLS on tables
ALTER TABLE dt_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE dt_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE dt_reservation ENABLE ROW LEVEL SECURITY;
ALTER TABLE dt_user_address ENABLE ROW LEVEL SECURITY;
ALTER TABLE dt_user_favorite ENABLE ROW LEVEL SECURITY;

-- Example policies (customize based on your needs)
CREATE POLICY "Users can view own data" ON dt_user
    FOR SELECT USING (auth.uid()::text = guid::text);

CREATE POLICY "Users can update own data" ON dt_user
    FOR UPDATE USING (auth.uid()::text = guid::text);
```

## Backup and Maintenance

### Regular Backups
- Use Supabase's automatic backups
- Consider additional backup strategies for production

### Monitoring
- Monitor database performance
- Set up alerts for errors
- Track API usage and performance

### Maintenance Tasks
```sql
-- Clean up old phone verifications (run weekly)
DELETE FROM dt_phone_verification 
WHERE created_at < NOW() - INTERVAL '7 days';

-- Clean up soft-deleted records (run monthly)
DELETE FROM dt_user_favorite 
WHERE is_deleted = true AND created_at < NOW() - INTERVAL '30 days';
```

This completes your database setup. The API will now have all the necessary tables and data to function properly!