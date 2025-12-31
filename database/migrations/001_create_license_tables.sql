-- ============================================
-- Single License Generator - Database Migration
-- ============================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- LOOKUP TABLES
-- ============================================

-- 1. State Lookup Table
CREATE TABLE IF NOT EXISTS lt_state_stt (
    stt_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stt_code VARCHAR(10) UNIQUE NOT NULL,
    stt_name VARCHAR(100) NOT NULL,
    stt_is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Phase Lookup Table
CREATE TABLE IF NOT EXISTS lt_phase_phs (
    phs_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phs_code VARCHAR(50) UNIQUE NOT NULL,
    phs_name VARCHAR(100) NOT NULL,
    phs_description TEXT,
    phs_is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. General Status Lookup Table
CREATE TABLE IF NOT EXISTS lt_general_status_gsts (
    gsts_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gsts_code VARCHAR(50) UNIQUE NOT NULL,
    gsts_name VARCHAR(100) NOT NULL,
    gsts_is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- DATA TABLES
-- ============================================

-- 4. License Table
CREATE TABLE IF NOT EXISTS dt_license_lcns (
    lcns_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lcns_number VARCHAR(50) UNIQUE NOT NULL,
    lcns_name VARCHAR(255) NOT NULL,
    lcns_photo_url TEXT,
    lcns_single_since DATE NOT NULL,
    lcns_phs_id UUID REFERENCES lt_phase_phs(phs_id),
    lcns_stt_id UUID REFERENCES lt_state_stt(stt_id),
    lcns_title VARCHAR(100),
    lcns_issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    lcns_expires_at TIMESTAMP WITH TIME ZONE,
    lcns_gsts_id UUID REFERENCES lt_general_status_gsts(gsts_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. License Extras Table (1:1 relationship with License)
CREATE TABLE IF NOT EXISTS dt_license_extras_lcex (
    lcex_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lcex_lcns_id UUID UNIQUE REFERENCES dt_license_lcns(lcns_id) ON DELETE CASCADE,
    lcex_situationships_count INT DEFAULT 0,
    lcex_dating_apps_count INT DEFAULT 0,
    lcex_ghosted_count INT DEFAULT 0,
    lcex_self_focus_count INT DEFAULT 0,
    lcex_bonus_titles JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- HISTORY TABLES
-- ============================================

-- 6. Activity Logs Table
CREATE TABLE IF NOT EXISTS ht_activity_logs_aclg (
    aclg_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aclg_lcns_id UUID REFERENCES dt_license_lcns(lcns_id) ON DELETE SET NULL,
    aclg_action VARCHAR(50) NOT NULL,
    aclg_ip_address VARCHAR(45),
    aclg_user_agent TEXT,
    aclg_metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_license_number ON dt_license_lcns(lcns_number);
CREATE INDEX IF NOT EXISTS idx_license_state ON dt_license_lcns(lcns_stt_id);
CREATE INDEX IF NOT EXISTS idx_license_status ON dt_license_lcns(lcns_gsts_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_license ON ht_activity_logs_aclg(aclg_lcns_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON ht_activity_logs_aclg(aclg_action);
CREATE INDEX IF NOT EXISTS idx_license_extras_license ON dt_license_extras_lcex(lcex_lcns_id);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for lookup tables
CREATE TRIGGER update_lt_state_stt_updated_at
    BEFORE UPDATE ON lt_state_stt
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lt_phase_phs_updated_at
    BEFORE UPDATE ON lt_phase_phs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lt_general_status_gsts_updated_at
    BEFORE UPDATE ON lt_general_status_gsts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Triggers for data tables
CREATE TRIGGER update_dt_license_lcns_updated_at
    BEFORE UPDATE ON dt_license_lcns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dt_license_extras_lcex_updated_at
    BEFORE UPDATE ON dt_license_extras_lcex
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FUNCTION: Generate License Number
-- ============================================

CREATE OR REPLACE FUNCTION generate_license_number(
    p_state_code VARCHAR,
    p_year INT DEFAULT EXTRACT(YEAR FROM NOW())::INT
)
RETURNS VARCHAR AS $$
DECLARE
    v_count INT;
    v_increment VARCHAR(4);
    v_license_number VARCHAR(50);
BEGIN
    -- Get count of licenses for this state and year
    SELECT COUNT(*) INTO v_count
    FROM dt_license_lcns
    WHERE lcns_number LIKE p_state_code || '-' || p_year || '-%';

    -- Increment and format as 4-digit number
    v_increment := LPAD((v_count + 1)::TEXT, 4, '0');

    -- Construct license number: STATE-YEAR-INCREMENT
    v_license_number := p_state_code || '-' || p_year || '-' || v_increment;

    RETURN v_license_number;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SEED DATA: Malaysian States
-- ============================================

INSERT INTO lt_state_stt (stt_code, stt_name, stt_is_active) VALUES
    ('JHR', 'Johor', true),
    ('KDH', 'Kedah', true),
    ('KTN', 'Kelantan', true),
    ('KUL', 'Kuala Lumpur', true),
    ('LBN', 'Labuan', true),
    ('MLK', 'Melaka', true),
    ('NSN', 'Negeri Sembilan', true),
    ('PHG', 'Pahang', true),
    ('PNG', 'Penang', true),
    ('PRK', 'Perak', true),
    ('PLS', 'Perlis', true),
    ('PJY', 'Putrajaya', true),
    ('SBH', 'Sabah', true),
    ('SGR', 'Selangor', true),
    ('SWK', 'Sarawak', true),
    ('TRG', 'Terengganu', true)
ON CONFLICT (stt_code) DO NOTHING;

-- ============================================
-- SEED DATA: Phases
-- ============================================

INSERT INTO lt_phase_phs (phs_code, phs_name, phs_description, phs_is_active) VALUES
    ('healing', 'Healing Arc', 'Currently in my healing era 🧘', true),
    ('chasing', 'In Pursuit', 'Actively looking for love', true),
    ('situationship', 'Situationship Survivor', 'It''s complicated... or not', true),
    ('content', 'Happily Single', 'Living my best life solo', true),
    ('focus', 'Self-Focus Mode', 'Choosing me over we', true),
    ('avoidant', 'Commitment-Phobic', 'Not ready for labels yet', true),
    ('hopeless', 'Hopeless Romantic', 'Still believing in fairy tales', true),
    ('jaded', 'Love Skeptic', 'Seen too much already', true)
ON CONFLICT (phs_code) DO NOTHING;

-- ============================================
-- SEED DATA: General Status
-- ============================================

INSERT INTO lt_general_status_gsts (gsts_code, gsts_name, gsts_is_active) VALUES
    ('active', 'Active', true),
    ('expired', 'Expired', true),
    ('renewed', 'Renewed', true),
    ('revoked', 'Revoked', true)
ON CONFLICT (gsts_code) DO NOTHING;

-- ============================================
-- STORAGE BUCKET SETUP (Run this in Supabase Dashboard)
-- ============================================

-- Note: Storage buckets should be created via Supabase Dashboard or Storage API
-- Bucket name: 'license-photos'
-- Public: true (for public access to license photos)
-- File size limit: 5MB
-- Allowed MIME types: image/jpeg, image/png, image/webp

COMMENT ON TABLE dt_license_lcns IS 'Single license certificates with all details';
COMMENT ON TABLE dt_license_extras_lcex IS 'Additional fun statistics for licenses (1:1 with dt_license_lcns)';
COMMENT ON TABLE ht_activity_logs_aclg IS 'Activity logs for license operations';
COMMENT ON TABLE lt_state_stt IS 'Malaysian states lookup';
COMMENT ON TABLE lt_phase_phs IS 'Relationship phase lookup';
COMMENT ON TABLE lt_general_status_gsts IS 'License status lookup (active, expired, etc.)';
