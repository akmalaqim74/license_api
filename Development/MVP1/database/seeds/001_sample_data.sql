-- Seed Data: Sample data for development and testing
-- Description: Insert sample branches, menu items, and test users

-- Insert sample branches
INSERT INTO dt_branch (
    name, code, address, city, state, postal_code, phone_number, email,
    latitude, longitude, opening_hours_data, supports_pickup, supports_reservations
) VALUES
(
    'Sorustation Bukit Bintang',
    'BB001',
    'Lot 1.01, Level 1, Pavilion Kuala Lumpur, 168 Jalan Bukit Bintang',
    'Kuala Lumpur',
    'Wilayah Persekutuan',
    '55100',
    '+60321234567',
    'bukitbintang@sorustation.com',
    3.1478,
    101.7123,
    '{
        "monday": {"open": "10:00", "close": "22:00"},
        "tuesday": {"open": "10:00", "close": "22:00"},
        "wednesday": {"open": "10:00", "close": "22:00"},
        "thursday": {"open": "10:00", "close": "22:00"},
        "friday": {"open": "10:00", "close": "23:00"},
        "saturday": {"open": "10:00", "close": "23:00"},
        "sunday": {"open": "10:00", "close": "22:00"}
    }',
    true,
    true
),
(
    'Sorustation Mid Valley',
    'MV001',
    'Lot LG-039, Lower Ground Floor, Mid Valley Megamall, Lingkaran Syed Putra',
    'Kuala Lumpur',
    'Wilayah Persekutuan',
    '59200',
    '+60387654321',
    'midvalley@sorustation.com',
    3.1185,
    101.6770,
    '{
        "monday": {"open": "10:00", "close": "22:00"},
        "tuesday": {"open": "10:00", "close": "22:00"},
        "wednesday": {"open": "10:00", "close": "22:00"},
        "thursday": {"open": "10:00", "close": "22:00"},
        "friday": {"open": "10:00", "close": "23:00"},
        "saturday": {"open": "10:00", "close": "23:00"},
        "sunday": {"open": "10:00", "close": "22:00"}
    }',
    true,
    true
),
(
    'Sorustation Sunway Pyramid',
    'SP001',
    'Lot F1.01, First Floor, Sunway Pyramid Shopping Mall, 3 Jalan PJS 11/15',
    'Petaling Jaya',
    'Selangor',
    '47500',
    '+60356789012',
    'sunway@sorustation.com',
    3.0733,
    101.6067,
    '{
        "monday": {"open": "10:00", "close": "22:00"},
        "tuesday": {"open": "10:00", "close": "22:00"},
        "wednesday": {"open": "10:00", "close": "22:00"},
        "thursday": {"open": "10:00", "close": "22:00"},
        "friday": {"open": "10:00", "close": "23:00"},
        "saturday": {"open": "10:00", "close": "23:00"},
        "sunday": {"open": "10:00", "close": "22:00"}
    }',
    true,
    true
);

-- Insert operating hours for branches
INSERT INTO dt_branch_operating_hours (branch_guid, day_of_week, open_time, close_time)
SELECT 
    b.guid,
    dow.day_num,
    CASE 
        WHEN dow.day_num IN (5, 6) THEN '10:00'::TIME -- Friday, Saturday
        ELSE '10:00'::TIME
    END,
    CASE 
        WHEN dow.day_num IN (5, 6) THEN '23:00'::TIME -- Friday, Saturday
        ELSE '22:00'::TIME
    END
FROM dt_branch b
CROSS JOIN (
    SELECT generate_series(0, 6) AS day_num
) dow;

-- Insert sample tables for each branch
INSERT INTO dt_branch_table (branch_guid, table_number, capacity, qr_code, status_id, position_x, position_y, table_type)
SELECT 
    b.guid,
    'T' || LPAD(t.table_num::TEXT, 2, '0'),
    CASE 
        WHEN t.table_num <= 6 THEN 2
        WHEN t.table_num <= 12 THEN 4
        WHEN t.table_num <= 16 THEN 6
        ELSE 8
    END,
    'QR' || b.code || 'T' || LPAD(t.table_num::TEXT, 2, '0') || EXTRACT(EPOCH FROM NOW())::INTEGER,
    (SELECT id FROM lt_status WHERE category = 'table' AND code = 'available'),
    (t.table_num % 4) * 100,
    (t.table_num / 4) * 100,
    CASE 
        WHEN t.table_num <= 12 THEN 'regular'
        WHEN t.table_num <= 16 THEN 'booth'
        ELSE 'private'
    END
FROM dt_branch b
CROSS JOIN generate_series(1, 20) AS t(table_num);

-- Insert sample menu items
INSERT INTO dt_menu_item (
    menu_category_id, name, slug, description, ingredients, allergens, price,
    images, preparation_time, calories, spice_level, dietary_tags, is_popular, is_new
) VALUES
-- Appetizers
(
    (SELECT id FROM lt_menu_category WHERE slug = 'appetizers'),
    'Crispy Spring Rolls',
    'crispy-spring-rolls',
    'Golden crispy spring rolls filled with fresh vegetables and served with sweet chili sauce',
    ARRAY['cabbage', 'carrot', 'bean sprouts', 'spring roll wrapper', 'sweet chili sauce'],
    ARRAY['gluten'],
    12.90,
    ARRAY['https://example.com/spring-rolls.jpg'],
    10,
    180,
    1,
    ARRAY['vegetarian'],
    true,
    false
),
(
    (SELECT id FROM lt_menu_category WHERE slug = 'appetizers'),
    'Chicken Satay',
    'chicken-satay',
    'Grilled chicken skewers marinated in aromatic spices, served with peanut sauce and cucumber salad',
    ARRAY['chicken thigh', 'turmeric', 'lemongrass', 'peanut sauce', 'cucumber'],
    ARRAY['peanuts'],
    16.90,
    ARRAY['https://example.com/chicken-satay.jpg'],
    15,
    250,
    2,
    ARRAY['halal', 'gluten-free'],
    true,
    false
),

-- Main Courses
(
    (SELECT id FROM lt_menu_category WHERE slug = 'main-courses'),
    'Nasi Lemak Ayam Rendang',
    'nasi-lemak-ayam-rendang',
    'Fragrant coconut rice served with spicy chicken rendang, sambal, fried anchovies, peanuts, and boiled egg',
    ARRAY['coconut rice', 'chicken rendang', 'sambal', 'anchovies', 'peanuts', 'boiled egg'],
    ARRAY['fish', 'peanuts'],
    24.90,
    ARRAY['https://example.com/nasi-lemak.jpg'],
    20,
    450,
    3,
    ARRAY['halal', 'spicy'],
    true,
    false
),
(
    (SELECT id FROM lt_menu_category WHERE slug = 'main-courses'),
    'Grilled Salmon Teriyaki',
    'grilled-salmon-teriyaki',
    'Fresh Atlantic salmon grilled to perfection with teriyaki glaze, served with steamed rice and vegetables',
    ARRAY['salmon fillet', 'teriyaki sauce', 'steamed rice', 'broccoli', 'carrots'],
    ARRAY['fish', 'soy'],
    32.90,
    ARRAY['https://example.com/salmon-teriyaki.jpg'],
    18,
    380,
    1,
    ARRAY['healthy'],
    false,
    true
),

-- Rice & Noodles
(
    (SELECT id FROM lt_menu_category WHERE slug = 'rice-noodles'),
    'Char Kway Teow',
    'char-kway-teow',
    'Stir-fried flat rice noodles with prawns, Chinese sausage, bean sprouts, and chives in dark soy sauce',
    ARRAY['flat rice noodles', 'prawns', 'chinese sausage', 'bean sprouts', 'chives', 'dark soy sauce'],
    ARRAY['shellfish', 'soy'],
    18.90,
    ARRAY['https://example.com/char-kway-teow.jpg'],
    12,
    420,
    2,
    ARRAY['spicy'],
    true,
    false
),
(
    (SELECT id FROM lt_menu_category WHERE slug = 'rice-noodles'),
    'Vegetarian Fried Rice',
    'vegetarian-fried-rice',
    'Wok-fried rice with mixed vegetables, tofu, and aromatic seasonings',
    ARRAY['jasmine rice', 'mixed vegetables', 'tofu', 'soy sauce', 'garlic'],
    ARRAY['soy'],
    15.90,
    ARRAY['https://example.com/veg-fried-rice.jpg'],
    10,
    320,
    1,
    ARRAY['vegetarian', 'vegan'],
    false,
    false
),

-- Beverages
(
    (SELECT id FROM lt_menu_category WHERE slug = 'beverages'),
    'Teh Tarik',
    'teh-tarik',
    'Traditional Malaysian pulled tea with condensed milk, served hot',
    ARRAY['black tea', 'condensed milk'],
    ARRAY['dairy'],
    4.50,
    ARRAY['https://example.com/teh-tarik.jpg'],
    5,
    120,
    0,
    ARRAY[],
    true,
    false
),
(
    (SELECT id FROM lt_menu_category WHERE slug = 'beverages'),
    'Fresh Coconut Water',
    'fresh-coconut-water',
    'Refreshing natural coconut water served chilled',
    ARRAY['young coconut'],
    ARRAY[],
    8.90,
    ARRAY['https://example.com/coconut-water.jpg'],
    3,
    45,
    0,
    ARRAY['healthy', 'vegan', 'gluten-free'],
    false,
    true
),

-- Desserts
(
    (SELECT id FROM lt_menu_category WHERE slug = 'desserts'),
    'Cendol',
    'cendol',
    'Traditional Malaysian dessert with pandan jelly, red beans, coconut milk, and palm sugar syrup',
    ARRAY['pandan jelly', 'red beans', 'coconut milk', 'palm sugar', 'shaved ice'],
    ARRAY[],
    9.90,
    ARRAY['https://example.com/cendol.jpg'],
    8,
    180,
    0,
    ARRAY['vegetarian', 'gluten-free'],
    true,
    false
);

-- Insert branch-specific menu availability
INSERT INTO dt_branch_menu_item (branch_guid, menu_item_guid, is_available, estimated_prep_time)
SELECT 
    b.guid,
    m.guid,
    true,
    m.preparation_time
FROM dt_branch b
CROSS JOIN dt_menu_item m;

-- Insert sample admin user
INSERT INTO dt_user (
    email, phone_number, password_hash, first_name, last_name,
    is_email_verified, is_phone_verified, status_id, preferences_data
) VALUES (
    'admin@sorustation.com',
    '+60123456789',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PJ/..2', -- password: admin123
    'Admin',
    'User',
    true,
    true,
    (SELECT id FROM lt_status WHERE category = 'user' AND code = 'active'),
    '{
        "language": "en",
        "dietaryRestrictions": [],
        "spiceLevel": 2,
        "notifications": {
            "push": true,
            "sms": true,
            "email": true,
            "orderUpdates": true,
            "reservationReminders": true,
            "promotions": false
        }
    }'
);

-- Insert sample test users
INSERT INTO dt_user (
    email, phone_number, password_hash, first_name, last_name,
    is_email_verified, is_phone_verified, status_id, preferences_data
) VALUES 
(
    'john.doe@example.com',
    '+60187654321',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PJ/..2', -- password: admin123
    'John',
    'Doe',
    true,
    true,
    (SELECT id FROM lt_status WHERE category = 'user' AND code = 'active'),
    '{
        "language": "en",
        "dietaryRestrictions": ["vegetarian"],
        "spiceLevel": 1,
        "notifications": {
            "push": true,
            "sms": false,
            "email": true,
            "orderUpdates": true,
            "reservationReminders": true,
            "promotions": true
        }
    }'
),
(
    'jane.smith@example.com',
    '+60198765432',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PJ/..2', -- password: admin123
    'Jane',
    'Smith',
    true,
    false,
    (SELECT id FROM lt_status WHERE category = 'user' AND code = 'active'),
    '{
        "language": "ms",
        "dietaryRestrictions": [],
        "spiceLevel": 4,
        "notifications": {
            "push": true,
            "sms": true,
            "email": false,
            "orderUpdates": true,
            "reservationReminders": true,
            "promotions": false
        }
    }'
);

-- Insert sample addresses for test users
INSERT INTO dt_user_address (
    user_guid, label, address_line1, city, state, postal_code,
    latitude, longitude, is_default
)
SELECT 
    u.guid,
    'Home',
    CASE 
        WHEN u.first_name = 'John' THEN '123 Jalan Ampang'
        WHEN u.first_name = 'Jane' THEN '456 Jalan Tun Razak'
        ELSE '789 Jalan Raja Chulan'
    END,
    'Kuala Lumpur',
    'Wilayah Persekutuan',
    '50450',
    3.1390 + (RANDOM() * 0.1 - 0.05),
    101.6869 + (RANDOM() * 0.1 - 0.05),
    true
FROM dt_user u
WHERE u.email != 'admin@sorustation.com';

-- Insert sample promo codes
INSERT INTO dt_promo_code (
    code, name, description, discount_type, discount_value,
    minimum_order_amount, maximum_discount_amount, usage_limit,
    valid_from, valid_until, applicable_branches
) VALUES
(
    'WELCOME10',
    'Welcome Discount',
    '10% off for new customers',
    'percentage',
    10.00,
    20.00,
    10.00,
    1000,
    NOW() - INTERVAL '1 day',
    NOW() + INTERVAL '30 days',
    ARRAY[]::UUID[]
),
(
    'LUNCH15',
    'Lunch Special',
    'RM15 off lunch orders above RM50',
    'fixed_amount',
    15.00,
    50.00,
    15.00,
    500,
    NOW() - INTERVAL '1 day',
    NOW() + INTERVAL '7 days',
    ARRAY[]::UUID[]
),
(
    'WEEKEND20',
    'Weekend Treat',
    '20% off weekend orders',
    'percentage',
    20.00,
    30.00,
    25.00,
    200,
    NOW() - INTERVAL '1 day',
    NOW() + INTERVAL '14 days',
    ARRAY[]::UUID[]
);