-- =====================================================
-- KALRO Livestock Management System - COMPREHENSIVE Supabase Schema
-- =====================================================
-- Complete database schema with ALL fields from forms
-- Includes RLS policies, triggers, views, and functions
-- Ready for production deployment
-- Version: 2.0 (Comprehensive)
-- Date: 2024-11-09
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy text search

-- =====================================================
-- CUSTOM TYPES & ENUMS
-- =====================================================

-- User roles
CREATE TYPE user_role AS ENUM ('Admin', 'Veterinarian', 'Technician', 'Farm Manager', 'Staff');

-- Animal types
CREATE TYPE species_type AS ENUM ('Cattle', 'Goat', 'Sheep', 'Poultry');
CREATE TYPE sex_type AS ENUM ('Male', 'Female');

-- Farm and program types
CREATE TYPE farm_type AS ENUM ('Main', 'Top', 'Lower', 'Ol Magogo');
CREATE TYPE program_type AS ENUM ('NSS', 'DCRS', 'SRRP', 'SHEEP');

-- Reproductive and breeding types
CREATE TYPE reproductive_status_type AS ENUM ('Open', 'Pregnant', 'Exposed', 'Lactating', 'Dry', 'Served');
CREATE TYPE breeding_method_type AS ENUM ('AI', 'Natural');
CREATE TYPE pregnancy_result_type AS ENUM ('Pregnant', 'Open', 'Exposed');

-- Health and medical types
CREATE TYPE health_record_type AS ENUM ('Treatment', 'Vaccination', 'Deworming', 'Checkup');
CREATE TYPE medical_category_type AS ENUM ('Antibiotic', 'Vaccine', 'Dewormer', 'Vitamin', 'Hormone', 'Antiseptic', 'Other');

-- Movement types
CREATE TYPE movement_type AS ENUM ('Transfer', 'Sale', 'Death', 'Cull');

-- Measurement and tracking types
CREATE TYPE measurement_source_type AS ENUM ('Scale', 'Tape', 'Visual Estimate');
CREATE TYPE lactation_status_type AS ENUM ('Active', 'Completed', 'Dried Off');

-- Feed management types
CREATE TYPE requisition_status_type AS ENUM ('Pending', 'Approved', 'Partially Approved', 'Rejected', 'Fulfilled');
CREATE TYPE feed_category_type AS ENUM ('Concentrate', 'Roughage', 'Supplement', 'Mineral');

-- Poultry types
CREATE TYPE flock_type AS ENUM ('Layers', 'Broilers', 'Breeders');
CREATE TYPE flock_status_type AS ENUM ('Active', 'Depleted', 'Sold');

-- Supply and inventory types
CREATE TYPE supply_category_type AS ENUM ('Identification', 'Equipment', 'Cleaning', 'Safety', 'Office', 'Other');
CREATE TYPE tank_status_type AS ENUM ('Active', 'Maintenance', 'Retired');
CREATE TYPE transaction_type AS ENUM ('Purchase', 'Sale', 'Usage', 'Allocation', 'Adjustment', 'Wastage');
CREATE TYPE inventory_category_type AS ENUM ('Feed', 'Medicine', 'Semen', 'Supply');

-- Notification types
CREATE TYPE notification_type AS ENUM ('Info', 'Warning', 'Error', 'Success');

-- Animal grades
CREATE TYPE animal_grade_type AS ENUM ('Purebred', 'Grade 1', 'Grade 2', 'Grade 3', 'Crossbred', 'Indigenous');

-- Animal source types
CREATE TYPE animal_source_type AS ENUM ('Born on Farm', 'Purchased', 'Transfer', 'Donation', 'Exchange');

-- Tag location types
CREATE TYPE tag_location_type AS ENUM ('Left Ear', 'Right Ear', 'Both Ears', 'None');

-- Tattoo location types
CREATE TYPE tattoo_location_type AS ENUM ('Left Ear', 'Right Ear', 'Flank', 'None');

-- =====================================================
-- CORE TABLES
-- =====================================================

-- Users/Profiles (extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'Staff',
    phone_number TEXT,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    programs program_type[] DEFAULT '{}',
    farms farm_type[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Animals (Core Entity) - COMPREHENSIVE with ALL form fields
CREATE TABLE public.animals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Basic Identification
    tag_number TEXT UNIQUE NOT NULL,
    name TEXT,
    species species_type NOT NULL,
    breed TEXT NOT NULL,
    sex sex_type NOT NULL,
    
    -- Tagging and Marking Information
    ear_tag_id TEXT,
    part_tagged tag_location_type,
    brand_no TEXT,
    part_tattooed tattoo_location_type,
    tattooing_date DATE,
    colour_markings TEXT,
    
    -- Location
    farm farm_type NOT NULL,
    program program_type NOT NULL,
    
    -- Status
    status TEXT NOT NULL,
    reproductive_status reproductive_status_type,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Birth and Age
    birth_date DATE NOT NULL,
    birth_weight DECIMAL(10, 2),
    
    -- Genetics and Family
    sire_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    dam_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    
    -- Registration and Genetics
    registered BOOLEAN DEFAULT FALSE,
    herdbook TEXT,
    grade animal_grade_type,
    parity INTEGER DEFAULT 0,
    
    -- Physical Measurements
    current_weight DECIMAL(10, 2),
    
    -- Reproductive Information
    current_lactation_number INTEGER,
    lactation_start_date DATE,
    dry_off_date DATE,
    expected_calving_date DATE,
    
    -- Origin and Acquisition
    source animal_source_type,
    origin TEXT,
    purchased_from TEXT,
    entry_date DATE,
    acquisition_cost DECIMAL(10, 2),
    registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Exit Information
    exit_date DATE,
    exit_reason TEXT,
    
    -- Media and Notes
    photo_url TEXT,
    notes TEXT,
    
    -- Group Assignment
    group_id UUID,
    
    -- Audit
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Validation constraints
    CONSTRAINT valid_species_program CHECK (
        (species = 'Cattle' AND program IN ('NSS', 'DCRS')) OR
        (species = 'Goat' AND program = 'SRRP') OR
        (species = 'Sheep' AND program = 'SHEEP') OR
        (species = 'Poultry')
    ),
    CONSTRAINT valid_dates CHECK (
        birth_date <= registration_date AND
        (entry_date IS NULL OR entry_date <= registration_date) AND
        (exit_date IS NULL OR exit_date >= registration_date)
    ),
    CONSTRAINT valid_weight CHECK (birth_weight IS NULL OR birth_weight > 0),
    CONSTRAINT valid_cost CHECK (acquisition_cost IS NULL OR acquisition_cost >= 0)
);

-- Weight Records - COMPREHENSIVE
CREATE TABLE public.weight_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    weight DECIMAL(10, 2) NOT NULL CHECK (weight > 0),
    measurement_source measurement_source_type NOT NULL,
    stage TEXT NOT NULL,
    height DECIMAL(10, 2) CHECK (height > 0),
    body_condition_score DECIMAL(2, 1) CHECK (body_condition_score BETWEEN 1 AND 5),
    heart_girth DECIMAL(10, 2) CHECK (heart_girth > 0),
    notes TEXT,
    recorded_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(animal_id, date)
);

-- Lactations - COMPREHENSIVE
CREATE TABLE public.lactations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    lactation_number INTEGER NOT NULL CHECK (lactation_number > 0),
    calving_date DATE NOT NULL,
    dry_off_date DATE,
    total_days INTEGER CHECK (total_days >= 0),
    total_milk DECIMAL(10, 2) CHECK (total_milk >= 0),
    peak_yield DECIMAL(10, 2) CHECK (peak_yield >= 0),
    average_yield DECIMAL(10, 2) CHECK (average_yield >= 0),
    status lactation_status_type NOT NULL DEFAULT 'Active',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(animal_id, lactation_number),
    CONSTRAINT valid_dry_off_date CHECK (dry_off_date IS NULL OR dry_off_date >= calving_date)
);

-- Milk Records - COMPREHENSIVE
CREATE TABLE public.milk_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    lactation_id UUID REFERENCES public.lactations(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    lactation_number INTEGER NOT NULL,
    days_in_milk INTEGER NOT NULL CHECK (days_in_milk >= 0),
    morning_yield DECIMAL(10, 2) NOT NULL CHECK (morning_yield >= 0),
    evening_yield DECIMAL(10, 2) NOT NULL CHECK (evening_yield >= 0),
    total_yield DECIMAL(10, 2) NOT NULL CHECK (total_yield >= 0),
    notes TEXT,
    recorded_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(animal_id, date)
);

-- Breeding Events - COMPREHENSIVE with Heat Observation
CREATE TABLE public.breeding_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    
    -- Heat Observation Information
    heat_observation_date DATE,
    heat_observation_time TIME,
    expected_service_time TIMESTAMPTZ,
    
    -- Breeding/Service Information
    date DATE NOT NULL,
    breeding_time TIME,
    method breeding_method_type NOT NULL,
    
    -- Sire Information
    sire_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    sire_name TEXT,
    semen_straw_id UUID,
    
    -- Technician Information
    technician_id UUID REFERENCES public.profiles(id),
    technician_name TEXT NOT NULL,
    
    -- Expected Follow-up Dates
    expected_heat_date DATE,
    expected_pd_date DATE,
    
    -- Additional Information
    notes TEXT,
    
    -- Audit
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_breeding_times CHECK (
        heat_observation_date IS NULL OR date >= heat_observation_date
    )
);

-- Pregnancy Checks - COMPREHENSIVE
CREATE TABLE public.pregnancy_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    breeding_event_id UUID REFERENCES public.breeding_events(id) ON DELETE SET NULL,
    check_date DATE NOT NULL,
    check_method TEXT,
    result pregnancy_result_type NOT NULL,
    expected_due_date DATE,
    veterinarian TEXT NOT NULL,
    veterinarian_id UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_due_date CHECK (expected_due_date IS NULL OR expected_due_date >= check_date)
);

-- Health Records - COMPREHENSIVE
CREATE TABLE public.health_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    type health_record_type NOT NULL,
    condition TEXT,
    diagnosis TEXT,
    medication TEXT,
    medication_id UUID,
    dosage TEXT,
    batch_number TEXT,
    administered_by TEXT NOT NULL,
    administered_by_id UUID REFERENCES public.profiles(id),
    withdrawal_period INTEGER CHECK (withdrawal_period >= 0),
    withdrawal_end_date DATE,
    cost DECIMAL(10, 2) CHECK (cost >= 0),
    follow_up_date DATE,
    temperature DECIMAL(4, 1),
    pulse_rate INTEGER,
    respiratory_rate INTEGER,
    treatment_outcome TEXT,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Movements - COMPREHENSIVE with External Transfer Details
CREATE TABLE public.movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    
    -- Movement Details
    date DATE NOT NULL,
    movement_time TIME,
    from_farm farm_type NOT NULL,
    to_farm farm_type,
    type movement_type NOT NULL,
    reason TEXT,
    
    -- Internal Movement
    recorded_by TEXT NOT NULL,
    recorded_by_id UUID REFERENCES public.profiles(id),
    
    -- External Transfer Flag
    is_external_transfer BOOLEAN DEFAULT FALSE,
    
    -- New Owner Information (for external transfers)
    new_owner_name TEXT,
    new_owner_farm TEXT,
    new_owner_contact TEXT,
    new_owner_email TEXT,
    new_owner_address TEXT,
    
    -- Sale/Financial Information
    sale_price DECIMAL(10, 2),
    payment_method TEXT,
    payment_reference TEXT,
    
    -- Transportation Details
    transport_company TEXT,
    transport_cost DECIMAL(10, 2),
    vehicle_registration TEXT,
    driver_name TEXT,
    driver_contact TEXT,
    
    -- Cull/Death Details
    cull_reason TEXT,
    death_cause TEXT,
    post_mortem_findings TEXT,
    disposal_method TEXT,
    
    -- Documentation
    movement_permit_number TEXT,
    health_certificate_number TEXT,
    
    -- Additional Information
    notes TEXT,
    
    -- Audit
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_external_transfer CHECK (
        NOT is_external_transfer OR 
        (new_owner_name IS NOT NULL AND new_owner_contact IS NOT NULL)
    )
);

-- =====================================================
-- FEED MANAGEMENT TABLES
-- =====================================================

-- Feed Inventory - COMPREHENSIVE
CREATE TABLE public.feed_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    feed_type TEXT NOT NULL UNIQUE,
    category feed_category_type NOT NULL,
    description TEXT,
    current_stock DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    reorder_level DECIMAL(10, 2) NOT NULL CHECK (reorder_level >= 0),
    reorder_quantity DECIMAL(10, 2) NOT NULL CHECK (reorder_quantity > 0),
    supplier TEXT,
    supplier_contact TEXT,
    supplier_email TEXT,
    last_restock_date DATE,
    last_restock_quantity DECIMAL(10, 2),
    expiry_date DATE,
    batch_number TEXT,
    storage_location TEXT,
    nutritional_info JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feed Requisitions - COMPREHENSIVE
CREATE TABLE public.feed_requisitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_number TEXT UNIQUE NOT NULL,
    program program_type NOT NULL,
    requested_by TEXT NOT NULL,
    requested_by_id UUID REFERENCES public.profiles(id),
    request_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status requisition_status_type NOT NULL DEFAULT 'Pending',
    purpose TEXT,
    justification TEXT,
    notes TEXT,
    reviewed_by TEXT,
    reviewed_by_id UUID REFERENCES public.profiles(id),
    review_date DATE,
    review_notes TEXT,
    approved_by TEXT,
    approved_by_id UUID REFERENCES public.profiles(id),
    approval_date DATE,
    fulfilled_by TEXT,
    fulfilled_by_id UUID REFERENCES public.profiles(id),
    fulfillment_date DATE,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feed Requisition Items - COMPREHENSIVE
CREATE TABLE public.feed_requisition_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_id UUID NOT NULL REFERENCES public.feed_requisitions(id) ON DELETE CASCADE,
    feed_type TEXT NOT NULL,
    feed_category feed_category_type,
    requested_quantity DECIMAL(10, 2) NOT NULL CHECK (requested_quantity > 0),
    approved_quantity DECIMAL(10, 2) CHECK (approved_quantity >= 0),
    fulfilled_quantity DECIMAL(10, 2) CHECK (fulfilled_quantity >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    total_cost DECIMAL(10, 2) NOT NULL CHECK (total_cost >= 0),
    purpose TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feed Allocations - COMPREHENSIVE
CREATE TABLE public.feed_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_id UUID REFERENCES public.feed_requisitions(id) ON DELETE SET NULL,
    program program_type NOT NULL,
    feed_type TEXT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    cost DECIMAL(10, 2) NOT NULL CHECK (cost >= 0),
    allocation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    allocated_by TEXT NOT NULL,
    allocated_by_id UUID REFERENCES public.profiles(id),
    valid_from DATE,
    valid_until DATE,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Animal Groups - COMPREHENSIVE
CREATE TABLE public.animal_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    program program_type NOT NULL,
    farm farm_type NOT NULL,
    species species_type,
    category TEXT NOT NULL,
    animal_count INTEGER NOT NULL DEFAULT 0 CHECK (animal_count >= 0),
    description TEXT,
    feeding_schedule TEXT,
    special_requirements TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(name, program, farm)
);

-- Feed Records - COMPREHENSIVE
CREATE TABLE public.feed_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    group_id UUID REFERENCES public.animal_groups(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    feeding_time TIME,
    feed_type TEXT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    cost DECIMAL(10, 2),
    feeding_method TEXT,
    feed_quality TEXT,
    consumption_rate TEXT,
    wastage DECIMAL(10, 2),
    recorded_by TEXT NOT NULL,
    recorded_by_id UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT feed_record_target CHECK (
        (animal_id IS NOT NULL AND group_id IS NULL) OR
        (animal_id IS NULL AND group_id IS NOT NULL)
    )
);

-- Program Feed Balances - COMPREHENSIVE
CREATE TABLE public.program_feed_balances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program program_type NOT NULL,
    feed_type TEXT NOT NULL,
    allocated_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (allocated_quantity >= 0),
    consumed_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (consumed_quantity >= 0),
    remaining_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (remaining_quantity >= 0),
    unit TEXT NOT NULL,
    last_allocation_date DATE,
    last_consumption_date DATE,
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(program, feed_type)
);

-- =====================================================
-- POULTRY MANAGEMENT TABLES
-- =====================================================

-- Poultry Flocks - COMPREHENSIVE
CREATE TABLE public.poultry_flocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type flock_type NOT NULL,
    breed TEXT NOT NULL,
    batch_number TEXT NOT NULL,
    
    -- Population
    initial_count INTEGER NOT NULL CHECK (initial_count > 0),
    current_count INTEGER NOT NULL CHECK (current_count >= 0),
    male_count INTEGER CHECK (male_count >= 0),
    female_count INTEGER CHECK (female_count >= 0),
    
    -- Dates
    date_acquired DATE NOT NULL,
    hatch_date DATE,
    placement_date DATE,
    
    -- Location
    house_number TEXT NOT NULL,
    pen_number TEXT,
    program program_type NOT NULL,
    farm farm_type NOT NULL,
    
    -- Status
    status flock_status_type NOT NULL DEFAULT 'Active',
    age_in_weeks INTEGER CHECK (age_in_weeks >= 0),
    
    -- Production Expectations
    expected_laying_date DATE,
    expected_harvest_date DATE,
    expected_production_rate DECIMAL(5, 2),
    
    -- Acquisition Details
    source TEXT,
    supplier TEXT,
    supplier_contact TEXT,
    acquisition_cost DECIMAL(10, 2),
    cost_per_bird DECIMAL(10, 2),
    
    -- Health and Management
    vaccination_schedule TEXT,
    feeding_program TEXT,
    mortality_rate DECIMAL(5, 2),
    
    -- Notes
    notes TEXT,
    
    -- Audit
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Poultry Egg Production - COMPREHENSIVE
CREATE TABLE public.poultry_egg_production (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flock_id UUID NOT NULL REFERENCES public.poultry_flocks(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    -- Egg Collection
    eggs_collected INTEGER NOT NULL DEFAULT 0 CHECK (eggs_collected >= 0),
    good_eggs INTEGER DEFAULT 0 CHECK (good_eggs >= 0),
    cracked_eggs INTEGER DEFAULT 0 CHECK (cracked_eggs >= 0),
    dirty_eggs INTEGER DEFAULT 0 CHECK (dirty_eggs >= 0),
    small_eggs INTEGER DEFAULT 0 CHECK (small_eggs >= 0),
    double_yolk_eggs INTEGER DEFAULT 0 CHECK (double_yolk_eggs >= 0),
    soft_shell_eggs INTEGER DEFAULT 0 CHECK (soft_shell_eggs >= 0),
    
    -- Egg Weight
    average_egg_weight DECIMAL(6, 2),
    total_egg_weight DECIMAL(10, 2),
    
    -- Flock Status
    total_birds INTEGER NOT NULL CHECK (total_birds > 0),
    mortality_count INTEGER DEFAULT 0 CHECK (mortality_count >= 0),
    culled_count INTEGER DEFAULT 0 CHECK (culled_count >= 0),
    mortality_reason TEXT,
    
    -- Production Rate
    production_rate DECIMAL(5, 2),
    hen_day_production DECIMAL(5, 2),
    
    -- Feed and Water Consumption
    feed_consumed DECIMAL(10, 2) CHECK (feed_consumed >= 0),
    feed_type TEXT,
    water_consumed DECIMAL(10, 2) CHECK (water_consumed >= 0),
    
    -- Environment
    temperature_min DECIMAL(4, 1),
    temperature_max DECIMAL(4, 1),
    humidity DECIMAL(5, 2),
    
    -- Recording
    recorded_by TEXT NOT NULL,
    recorded_by_id UUID REFERENCES public.profiles(id),
    notes TEXT,
    
    -- Audit
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(flock_id, date)
);

-- Poultry Mortality Records - NEW
CREATE TABLE public.poultry_mortality (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flock_id UUID NOT NULL REFERENCES public.poultry_flocks(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    mortality_count INTEGER NOT NULL CHECK (mortality_count > 0),
    cause TEXT,
    age_in_weeks INTEGER,
    post_mortem_findings TEXT,
    action_taken TEXT,
    veterinarian TEXT,
    recorded_by TEXT NOT NULL,
    recorded_by_id UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- INVENTORY MANAGEMENT TABLES
-- =====================================================

-- Medical Inventory - COMPREHENSIVE
CREATE TABLE public.medical_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category medical_category_type NOT NULL,
    description TEXT,
    
    -- Stock Information
    current_stock DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    reorder_level DECIMAL(10, 2) NOT NULL CHECK (reorder_level >= 0),
    reorder_quantity DECIMAL(10, 2),
    
    -- Batch Information
    batch_number TEXT,
    manufacturer TEXT,
    expiry_date DATE,
    manufacture_date DATE,
    
    -- Supplier Information
    supplier TEXT,
    supplier_contact TEXT,
    supplier_email TEXT,
    
    -- Procurement
    last_restock_date DATE,
    last_restock_quantity DECIMAL(10, 2),
    last_restock_cost DECIMAL(10, 2),
    
    -- Medical Specifications
    withdrawal_period INTEGER CHECK (withdrawal_period >= 0),
    dosage_instructions TEXT,
    administration_route TEXT,
    active_ingredients TEXT,
    contraindications TEXT,
    
    -- Storage
    storage_conditions TEXT,
    storage_location TEXT,
    requires_refrigeration BOOLEAN DEFAULT FALSE,
    
    -- Regulatory
    veterinary_prescription_required BOOLEAN DEFAULT FALSE,
    regulatory_approval_number TEXT,
    
    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Semen Tanks - COMPREHENSIVE
CREATE TABLE public.semen_tanks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tank_number TEXT UNIQUE NOT NULL,
    tank_name TEXT,
    location farm_type NOT NULL,
    
    -- Capacity
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    current_straws INTEGER NOT NULL DEFAULT 0 CHECK (current_straws >= 0),
    available_straws INTEGER GENERATED ALWAYS AS (capacity - current_straws) STORED,
    
    -- Status
    status tank_status_type NOT NULL DEFAULT 'Active',
    
    -- Maintenance
    last_maintenance_date DATE,
    next_maintenance_date DATE,
    maintenance_frequency_days INTEGER DEFAULT 90,
    liquid_nitrogen_level DECIMAL(5, 2),
    last_nitrogen_refill_date DATE,
    
    -- Tank Specifications
    manufacturer TEXT,
    model TEXT,
    serial_number TEXT,
    year_of_manufacture INTEGER,
    tank_type TEXT,
    
    -- Temperature Monitoring
    temperature DECIMAL(6, 2),
    temperature_alarm_threshold DECIMAL(6, 2),
    last_temperature_check TIMESTAMPTZ,
    
    -- Responsible Person
    custodian TEXT,
    custodian_id UUID REFERENCES public.profiles(id),
    
    -- Notes
    notes TEXT,
    
    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT capacity_check CHECK (current_straws <= capacity)
);

-- Semen Straws - COMPREHENSIVE
CREATE TABLE public.semen_straws (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tank_id UUID NOT NULL REFERENCES public.semen_tanks(id) ON DELETE CASCADE,
    
    -- Bull Information
    bull_name TEXT NOT NULL,
    bull_breed TEXT NOT NULL,
    bull_registration_number TEXT NOT NULL,
    bull_origin TEXT,
    
    -- Genetic Information
    genetic_index JSONB,
    breeding_value JSONB,
    pedigree_info TEXT,
    
    -- Semen Details
    collection_date DATE,
    species species_type NOT NULL,
    semen_quality_grade TEXT,
    concentration TEXT,
    motility_percentage DECIMAL(5, 2),
    
    -- Inventory
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    straws_used INTEGER DEFAULT 0 CHECK (straws_used >= 0),
    straws_remaining INTEGER GENERATED ALWAYS AS (quantity - straws_used) STORED,
    
    -- Financial
    cost_per_straw DECIMAL(10, 2) NOT NULL CHECK (cost_per_straw >= 0),
    total_cost DECIMAL(10, 2),
    
    -- Supplier Information
    supplier TEXT NOT NULL,
    supplier_contact TEXT,
    supplier_country TEXT,
    
    -- Batch and Quality
    batch_number TEXT,
    certificate_number TEXT,
    quarantine_status TEXT,
    quarantine_release_date DATE,
    
    -- Storage
    canister_number TEXT,
    goblet_number TEXT,
    cane_number TEXT,
    date_received DATE NOT NULL,
    date_stored DATE,
    
    -- Expiry and Quality
    expiry_date DATE,
    quality_test_date DATE,
    quality_test_results TEXT,
    
    -- Notes
    notes TEXT,
    
    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Semen Usage Records - NEW
CREATE TABLE public.semen_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    straw_id UUID NOT NULL REFERENCES public.semen_straws(id) ON DELETE CASCADE,
    breeding_event_id UUID REFERENCES public.breeding_events(id) ON DELETE SET NULL,
    animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    date_used DATE NOT NULL,
    used_by TEXT NOT NULL,
    used_by_id UUID REFERENCES public.profiles(id),
    success BOOLEAN,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Supply Inventory - COMPREHENSIVE
CREATE TABLE public.supply_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category supply_category_type NOT NULL,
    description TEXT,
    
    -- Stock
    current_stock DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    reorder_level DECIMAL(10, 2) NOT NULL CHECK (reorder_level >= 0),
    reorder_quantity DECIMAL(10, 2),
    
    -- Supplier
    supplier TEXT,
    supplier_contact TEXT,
    supplier_email TEXT,
    
    -- Procurement
    last_restock_date DATE,
    last_restock_quantity DECIMAL(10, 2),
    last_restock_cost DECIMAL(10, 2),
    
    -- Specifications
    brand TEXT,
    model TEXT,
    part_number TEXT,
    specifications JSONB,
    
    -- Storage
    storage_location TEXT,
    
    -- Warranty
    warranty_period INTEGER,
    warranty_expiry DATE,
    
    -- Notes
    notes TEXT,
    
    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory Transactions - COMPREHENSIVE
CREATE TABLE public.inventory_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Transaction Type
    type transaction_type NOT NULL,
    category inventory_category_type NOT NULL,
    
    -- Item Details
    item_id UUID NOT NULL,
    item_name TEXT NOT NULL,
    
    -- Quantity and Cost
    quantity DECIMAL(10, 2) NOT NULL CHECK (quantity != 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    total_amount DECIMAL(10, 2) NOT NULL,
    
    -- Date and Time
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    transaction_time TIME,
    
    -- Program Assignment
    program program_type,
    farm farm_type,
    
    -- Supplier/Buyer Information
    supplier_buyer_name TEXT,
    supplier_buyer_contact TEXT,
    
    -- Payment Information
    payment_method TEXT,
    payment_reference TEXT,
    invoice_number TEXT,
    receipt_number TEXT,
    
    -- Batch and Quality
    batch_number TEXT,
    quality_grade TEXT,
    
    -- References
    reference TEXT,
    requisition_id UUID,
    
    -- Recording
    recorded_by TEXT NOT NULL,
    recorded_by_id UUID REFERENCES public.profiles(id),
    approved_by TEXT,
    approved_by_id UUID REFERENCES public.profiles(id),
    
    -- Notes
    notes TEXT,
    
    -- Audit
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- FINANCIAL MANAGEMENT TABLES - NEW
-- =====================================================

-- Income Records
CREATE TABLE public.income_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    income_type TEXT NOT NULL,
    category TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    program program_type,
    farm farm_type,
    source TEXT,
    payment_method TEXT,
    reference_number TEXT,
    invoice_number TEXT,
    receipt_number TEXT,
    related_entity_type TEXT,
    related_entity_id UUID,
    recorded_by TEXT NOT NULL,
    recorded_by_id UUID REFERENCES public.profiles(id),
    approved_by TEXT,
    approved_by_id UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expense Records
CREATE TABLE public.expense_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    expense_type TEXT NOT NULL,
    category TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    program program_type,
    farm farm_type,
    payee TEXT NOT NULL,
    payment_method TEXT,
    reference_number TEXT,
    invoice_number TEXT,
    receipt_number TEXT,
    related_entity_type TEXT,
    related_entity_id UUID,
    recorded_by TEXT NOT NULL,
    recorded_by_id UUID REFERENCES public.profiles(id),
    approved_by TEXT,
    approved_by_id UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- SYSTEM TABLES
-- =====================================================

-- Notifications - COMPREHENSIVE
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type notification_type NOT NULL DEFAULT 'Info',
    priority INTEGER DEFAULT 0,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    link TEXT,
    action_url TEXT,
    metadata JSONB,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Logs - COMPREHENSIVE
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id),
    user_email TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    old_value JSONB,
    new_value JSONB,
    changes JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id TEXT,
    request_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- System Settings - COMPREHENSIVE
CREATE TABLE public.system_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    data_type TEXT NOT NULL,
    description TEXT,
    category TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    validation_rules JSONB,
    updated_by UUID REFERENCES public.profiles(id),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents/Files metadata - COMPREHENSIVE
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    document_type TEXT,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT,
    storage_path TEXT NOT NULL,
    storage_bucket TEXT DEFAULT 'documents',
    url TEXT,
    thumbnail_url TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    tags TEXT[],
    uploaded_by UUID REFERENCES public.profiles(id),
    description TEXT,
    version INTEGER DEFAULT 1,
    checksum TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity Timeline - NEW
CREATE TABLE public.activity_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    activity_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB,
    user_id UUID REFERENCES public.profiles(id),
    user_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scheduled Tasks/Reminders - NEW
CREATE TABLE public.scheduled_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    scheduled_date DATE NOT NULL,
    scheduled_time TIME,
    priority TEXT,
    status TEXT DEFAULT 'Pending',
    assigned_to UUID REFERENCES public.profiles(id),
    assigned_to_name TEXT,
    related_entity_type TEXT,
    related_entity_id UUID,
    completed_at TIMESTAMPTZ,
    completed_by UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Animals indexes
CREATE INDEX idx_animals_tag_number ON public.animals(tag_number);
CREATE INDEX idx_animals_species ON public.animals(species);
CREATE INDEX idx_animals_farm ON public.animals(farm);
CREATE INDEX idx_animals_program ON public.animals(program);
CREATE INDEX idx_animals_is_active ON public.animals(is_active);
CREATE INDEX idx_animals_reproductive_status ON public.animals(reproductive_status);
CREATE INDEX idx_animals_sire_dam ON public.animals(sire_id, dam_id);
CREATE INDEX idx_animals_group ON public.animals(group_id);
CREATE INDEX idx_animals_birth_date ON public.animals(birth_date);
CREATE INDEX idx_animals_entry_date ON public.animals(entry_date);

-- Full-text search index on animals
CREATE INDEX idx_animals_search ON public.animals USING gin(to_tsvector('english', 
    coalesce(tag_number, '') || ' ' || 
    coalesce(name, '') || ' ' || 
    coalesce(breed, '')
));

-- Weight records indexes
CREATE INDEX idx_weight_records_animal ON public.weight_records(animal_id);
CREATE INDEX idx_weight_records_date ON public.weight_records(date DESC);

-- Milk records indexes
CREATE INDEX idx_milk_records_animal ON public.milk_records(animal_id);
CREATE INDEX idx_milk_records_date ON public.milk_records(date DESC);
CREATE INDEX idx_milk_records_lactation ON public.milk_records(lactation_id);

-- Lactations indexes
CREATE INDEX idx_lactations_animal ON public.lactations(animal_id);
CREATE INDEX idx_lactations_status ON public.lactations(status);

-- Breeding indexes
CREATE INDEX idx_breeding_events_animal ON public.breeding_events(animal_id);
CREATE INDEX idx_breeding_events_date ON public.breeding_events(date DESC);
CREATE INDEX idx_breeding_events_method ON public.breeding_events(method);
CREATE INDEX idx_pregnancy_checks_animal ON public.pregnancy_checks(animal_id);
CREATE INDEX idx_pregnancy_checks_result ON public.pregnancy_checks(result);
CREATE INDEX idx_pregnancy_checks_breeding ON public.pregnancy_checks(breeding_event_id);

-- Health records indexes
CREATE INDEX idx_health_records_animal ON public.health_records(animal_id);
CREATE INDEX idx_health_records_date ON public.health_records(date DESC);
CREATE INDEX idx_health_records_type ON public.health_records(type);

-- Movements indexes
CREATE INDEX idx_movements_animal ON public.movements(animal_id);
CREATE INDEX idx_movements_date ON public.movements(date DESC);
CREATE INDEX idx_movements_type ON public.movements(type);
CREATE INDEX idx_movements_farms ON public.movements(from_farm, to_farm);

-- Feed management indexes
CREATE INDEX idx_feed_requisitions_program ON public.feed_requisitions(program);
CREATE INDEX idx_feed_requisitions_status ON public.feed_requisitions(status);
CREATE INDEX idx_feed_requisitions_date ON public.feed_requisitions(request_date DESC);
CREATE INDEX idx_feed_allocations_program ON public.feed_allocations(program);
CREATE INDEX idx_feed_records_date ON public.feed_records(date DESC);
CREATE INDEX idx_feed_records_animal ON public.feed_records(animal_id);
CREATE INDEX idx_feed_records_group ON public.feed_records(group_id);

-- Poultry indexes
CREATE INDEX idx_poultry_flocks_program ON public.poultry_flocks(program);
CREATE INDEX idx_poultry_flocks_farm ON public.poultry_flocks(farm);
CREATE INDEX idx_poultry_flocks_status ON public.poultry_flocks(status);
CREATE INDEX idx_poultry_flocks_batch ON public.poultry_flocks(batch_number);
CREATE INDEX idx_egg_production_flock ON public.poultry_egg_production(flock_id);
CREATE INDEX idx_egg_production_date ON public.poultry_egg_production(date DESC);

-- Inventory indexes
CREATE INDEX idx_medical_inventory_category ON public.medical_inventory(category);
CREATE INDEX idx_medical_inventory_expiry ON public.medical_inventory(expiry_date);
CREATE INDEX idx_semen_tanks_location ON public.semen_tanks(location);
CREATE INDEX idx_semen_tanks_status ON public.semen_tanks(status);
CREATE INDEX idx_semen_straws_tank ON public.semen_straws(tank_id);
CREATE INDEX idx_semen_straws_species ON public.semen_straws(species);
CREATE INDEX idx_inventory_transactions_date ON public.inventory_transactions(date DESC);
CREATE INDEX idx_inventory_transactions_category ON public.inventory_transactions(category);
CREATE INDEX idx_inventory_transactions_program ON public.inventory_transactions(program);
CREATE INDEX idx_inventory_transactions_type ON public.inventory_transactions(type);

-- Financial indexes
CREATE INDEX idx_income_records_date ON public.income_records(date DESC);
CREATE INDEX idx_income_records_program ON public.income_records(program);
CREATE INDEX idx_expense_records_date ON public.expense_records(date DESC);
CREATE INDEX idx_expense_records_program ON public.expense_records(program);

-- System indexes
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);
CREATE INDEX idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_documents_entity ON public.documents(entity_type, entity_id);
CREATE INDEX idx_activity_timeline_entity ON public.activity_timeline(entity_type, entity_id);
CREATE INDEX idx_activity_timeline_created ON public.activity_timeline(created_at DESC);
CREATE INDEX idx_scheduled_tasks_date ON public.scheduled_tasks(scheduled_date);
CREATE INDEX idx_scheduled_tasks_assigned ON public.scheduled_tasks(assigned_to);
CREATE INDEX idx_scheduled_tasks_status ON public.scheduled_tasks(status);

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_animals_updated_at BEFORE UPDATE ON public.animals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lactations_updated_at BEFORE UPDATE ON public.lactations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feed_inventory_updated_at BEFORE UPDATE ON public.feed_inventory
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feed_requisitions_updated_at BEFORE UPDATE ON public.feed_requisitions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_animal_groups_updated_at BEFORE UPDATE ON public.animal_groups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_program_feed_balances_updated_at BEFORE UPDATE ON public.program_feed_balances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_poultry_flocks_updated_at BEFORE UPDATE ON public.poultry_flocks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_inventory_updated_at BEFORE UPDATE ON public.medical_inventory
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_semen_tanks_updated_at BEFORE UPDATE ON public.semen_tanks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_supply_inventory_updated_at BEFORE UPDATE ON public.supply_inventory
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scheduled_tasks_updated_at BEFORE UPDATE ON public.scheduled_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate lactation totals
CREATE OR REPLACE FUNCTION calculate_lactation_totals()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.lactations
    SET 
        total_milk = (
            SELECT COALESCE(SUM(total_yield), 0)
            FROM public.milk_records 
            WHERE lactation_id = NEW.lactation_id
        ),
        peak_yield = (
            SELECT COALESCE(MAX(total_yield), 0)
            FROM public.milk_records 
            WHERE lactation_id = NEW.lactation_id
        ),
        average_yield = (
            SELECT COALESCE(AVG(total_yield), 0)
            FROM public.milk_records 
            WHERE lactation_id = NEW.lactation_id
        ),
        total_days = (
            SELECT COUNT(DISTINCT date)
            FROM public.milk_records 
            WHERE lactation_id = NEW.lactation_id
        ),
        updated_at = NOW()
    WHERE id = NEW.lactation_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_lactation_totals
AFTER INSERT OR UPDATE ON public.milk_records
FOR EACH ROW
EXECUTE FUNCTION calculate_lactation_totals();

-- Function to update animal weight from weight records
CREATE OR REPLACE FUNCTION update_animal_current_weight()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.animals
    SET current_weight = NEW.weight,
        updated_at = NOW()
    WHERE id = NEW.animal_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_animal_weight
AFTER INSERT ON public.weight_records
FOR EACH ROW
EXECUTE FUNCTION update_animal_current_weight();

-- Function to update feed inventory on transaction
CREATE OR REPLACE FUNCTION update_feed_inventory_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.category = 'Feed' THEN
        UPDATE public.feed_inventory
        SET 
            current_stock = current_stock + 
                CASE 
                    WHEN NEW.type IN ('Purchase', 'Adjustment') THEN NEW.quantity
                    WHEN NEW.type IN ('Usage', 'Sale', 'Wastage', 'Allocation') THEN -NEW.quantity
                    ELSE 0
                END,
            updated_at = NOW()
        WHERE feed_type = NEW.item_name;
        
        -- Create low stock notification if needed
        PERFORM create_low_stock_notification('Feed', NEW.item_name);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_feed_inventory_trigger
AFTER INSERT ON public.inventory_transactions
FOR EACH ROW
EXECUTE FUNCTION update_feed_inventory_on_transaction();

-- Function to update medical inventory on transaction
CREATE OR REPLACE FUNCTION update_medical_inventory_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.category = 'Medicine' THEN
        UPDATE public.medical_inventory
        SET 
            current_stock = current_stock + 
                CASE 
                    WHEN NEW.type IN ('Purchase', 'Adjustment') THEN NEW.quantity
                    WHEN NEW.type IN ('Usage', 'Sale', 'Wastage') THEN -NEW.quantity
                    ELSE 0
                END,
            updated_at = NOW()
        WHERE id = NEW.item_id;
        
        -- Create low stock notification if needed
        PERFORM create_low_stock_notification('Medicine', (SELECT name FROM public.medical_inventory WHERE id = NEW.item_id));
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_medical_inventory_trigger
AFTER INSERT ON public.inventory_transactions
FOR EACH ROW
EXECUTE FUNCTION update_medical_inventory_on_transaction();

-- Function to create low stock notifications
CREATE OR REPLACE FUNCTION create_low_stock_notification(
    p_category TEXT,
    p_item_name TEXT
)
RETURNS VOID AS $$
DECLARE
    v_current_stock DECIMAL(10, 2);
    v_reorder_level DECIMAL(10, 2);
    v_admin_users UUID[];
BEGIN
    -- Get current stock based on category
    IF p_category = 'Feed' THEN
        SELECT current_stock, reorder_level 
        INTO v_current_stock, v_reorder_level
        FROM public.feed_inventory 
        WHERE feed_type = p_item_name;
    ELSIF p_category = 'Medicine' THEN
        SELECT current_stock, reorder_level 
        INTO v_current_stock, v_reorder_level
        FROM public.medical_inventory 
        WHERE name = p_item_name;
    END IF;
    
    -- If stock is at or below reorder level, create notification
    IF v_current_stock <= v_reorder_level THEN
        -- Get all admin and farm manager users
        SELECT ARRAY_AGG(id)
        INTO v_admin_users
        FROM public.profiles
        WHERE role IN ('Admin', 'Farm Manager');
        
        -- Create notifications for each admin user
        INSERT INTO public.notifications (user_id, title, message, type, priority)
        SELECT 
            user_id,
            'Low Stock Alert',
            format('%s "%s" is low in stock. Current: %s, Reorder Level: %s', 
                   p_category, p_item_name, v_current_stock, v_reorder_level),
            'Warning',
            1
        FROM UNNEST(v_admin_users) AS user_id;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update animal group count
CREATE OR REPLACE FUNCTION update_animal_group_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        IF NEW.group_id IS NOT NULL THEN
            UPDATE public.animal_groups
            SET animal_count = (
                SELECT COUNT(*) 
                FROM public.animals 
                WHERE group_id = NEW.group_id AND is_active = TRUE
            ),
            updated_at = NOW()
            WHERE id = NEW.group_id;
        END IF;
    END IF;
    
    IF TG_OP = 'UPDATE' AND OLD.group_id IS DISTINCT FROM NEW.group_id THEN
        IF OLD.group_id IS NOT NULL THEN
            UPDATE public.animal_groups
            SET animal_count = (
                SELECT COUNT(*) 
                FROM public.animals 
                WHERE group_id = OLD.group_id AND is_active = TRUE
            ),
            updated_at = NOW()
            WHERE id = OLD.group_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_group_count_on_animal_change
AFTER INSERT OR UPDATE OF group_id, is_active ON public.animals
FOR EACH ROW
EXECUTE FUNCTION update_animal_group_count();

-- Function to log activity
CREATE OR REPLACE FUNCTION log_activity()
RETURNS TRIGGER AS $$
DECLARE
    v_user_name TEXT;
    v_activity_title TEXT;
BEGIN
    -- Get user name
    SELECT full_name INTO v_user_name
    FROM public.profiles
    WHERE id = NEW.created_by;
    
    -- Determine activity title based on table
    v_activity_title := format('New %s record created', TG_TABLE_NAME);
    
    -- Insert activity
    INSERT INTO public.activity_timeline (
        entity_type,
        entity_id,
        activity_type,
        title,
        user_id,
        user_name
    ) VALUES (
        TG_TABLE_NAME,
        NEW.id,
        TG_OP,
        v_activity_title,
        NEW.created_by,
        v_user_name
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply activity logging to key tables
CREATE TRIGGER log_animal_activity
AFTER INSERT ON public.animals
FOR EACH ROW
EXECUTE FUNCTION log_activity();

CREATE TRIGGER log_health_activity
AFTER INSERT ON public.health_records
FOR EACH ROW
EXECUTE FUNCTION log_activity();

CREATE TRIGGER log_breeding_activity
AFTER INSERT ON public.breeding_events
FOR EACH ROW
EXECUTE FUNCTION log_activity();

-- Function to update poultry flock count
CREATE OR REPLACE FUNCTION update_poultry_flock_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.poultry_flocks
    SET 
        current_count = current_count - NEW.mortality_count - COALESCE(NEW.culled_count, 0),
        updated_at = NOW()
    WHERE id = NEW.flock_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_flock_count_on_production
AFTER INSERT ON public.poultry_egg_production
FOR EACH ROW
EXECUTE FUNCTION update_poultry_flock_count();

-- =====================================================
-- VIEWS FOR REPORTING
-- =====================================================

-- Active Animals View
CREATE OR REPLACE VIEW v_active_animals AS
SELECT 
    a.*,
    EXTRACT(YEAR FROM AGE(CURRENT_DATE, a.birth_date)) AS age_years,
    EXTRACT(MONTH FROM AGE(CURRENT_DATE, a.birth_date)) AS age_months,
    s.name AS sire_name,
    s.tag_number AS sire_tag,
    d.name AS dam_name,
    d.tag_number AS dam_tag,
    g.name AS group_name,
    p.full_name AS created_by_name
FROM public.animals a
LEFT JOIN public.animals s ON a.sire_id = s.id
LEFT JOIN public.animals d ON a.dam_id = d.id
LEFT JOIN public.animal_groups g ON a.group_id = g.id
LEFT JOIN public.profiles p ON a.created_by = p.id
WHERE a.is_active = TRUE;

-- Pregnant Animals View
CREATE OR REPLACE VIEW v_pregnant_animals AS
SELECT 
    a.id,
    a.tag_number,
    a.name,
    a.species,
    a.breed,
    a.farm,
    a.program,
    pc.expected_due_date,
    CURRENT_DATE - pc.check_date AS days_confirmed,
    pc.expected_due_date - CURRENT_DATE AS days_until_due,
    be.date AS breeding_date,
    be.method AS breeding_method,
    be.sire_name
FROM public.animals a
INNER JOIN public.pregnancy_checks pc ON a.id = pc.animal_id
LEFT JOIN public.breeding_events be ON pc.breeding_event_id = be.id
WHERE pc.result = 'Pregnant'
AND a.is_active = TRUE
ORDER BY pc.expected_due_date;

-- Milk Production Summary View
CREATE OR REPLACE VIEW v_milk_production_summary AS
SELECT 
    a.id AS animal_id,
    a.tag_number,
    a.name,
    a.farm,
    a.program,
    l.lactation_number,
    l.status AS lactation_status,
    COUNT(mr.id) AS total_records,
    SUM(mr.total_yield) AS total_milk,
    AVG(mr.total_yield) AS average_daily_yield,
    MAX(mr.total_yield) AS peak_yield,
    MIN(mr.date) AS first_record_date,
    MAX(mr.date) AS last_record_date
FROM public.animals a
INNER JOIN public.lactations l ON a.id = l.animal_id
LEFT JOIN public.milk_records mr ON l.id = mr.lactation_id
WHERE a.is_active = TRUE
GROUP BY a.id, a.tag_number, a.name, a.farm, a.program, l.lactation_number, l.status;

-- Inventory Status View
CREATE OR REPLACE VIEW v_inventory_status AS
SELECT 
    'Feed' AS category,
    feed_type AS item_name,
    current_stock,
    unit,
    reorder_level,
    CASE 
        WHEN current_stock <= 0 THEN 'Out of Stock'
        WHEN current_stock <= reorder_level THEN 'Low Stock'
        ELSE 'In Stock'
    END AS status,
    (current_stock * unit_cost) AS total_value
FROM public.feed_inventory
UNION ALL
SELECT 
    'Medicine' AS category,
    name AS item_name,
    current_stock,
    unit,
    reorder_level,
    CASE 
        WHEN current_stock <= 0 THEN 'Out of Stock'
        WHEN current_stock <= reorder_level THEN 'Low Stock'
        WHEN expiry_date IS NOT NULL AND expiry_date <= CURRENT_DATE + INTERVAL '3 months' THEN 'Expiring Soon'
        ELSE 'In Stock'
    END AS status,
    (current_stock * unit_cost) AS total_value
FROM public.medical_inventory
UNION ALL
SELECT 
    'Supply' AS category,
    name AS item_name,
    current_stock,
    unit,
    reorder_level,
    CASE 
        WHEN current_stock <= 0 THEN 'Out of Stock'
        WHEN current_stock <= reorder_level THEN 'Low Stock'
        ELSE 'In Stock'
    END AS status,
    (current_stock * unit_cost) AS total_value
FROM public.supply_inventory;

-- Feed Requisition Summary View
CREATE OR REPLACE VIEW v_feed_requisition_summary AS
SELECT 
    fr.id,
    fr.requisition_number,
    fr.program,
    fr.status,
    fr.request_date,
    fr.requested_by,
    COUNT(fri.id) AS item_count,
    SUM(fri.total_cost) AS total_amount,
    SUM(CASE WHEN fri.approved_quantity IS NOT NULL THEN fri.approved_quantity * fri.unit_cost ELSE 0 END) AS approved_amount,
    fr.review_date,
    fr.reviewed_by
FROM public.feed_requisitions fr
LEFT JOIN public.feed_requisition_items fri ON fr.id = fri.requisition_id
GROUP BY fr.id;

-- Health Summary View
CREATE OR REPLACE VIEW v_health_summary AS
SELECT 
    a.id AS animal_id,
    a.tag_number,
    a.name,
    a.species,
    a.farm,
    COUNT(DISTINCT hr.id) AS total_health_records,
    COUNT(DISTINCT CASE WHEN hr.type = 'Treatment' THEN hr.id END) AS treatment_count,
    COUNT(DISTINCT CASE WHEN hr.type = 'Vaccination' THEN hr.id END) AS vaccination_count,
    COUNT(DISTINCT CASE WHEN hr.type = 'Deworming' THEN hr.id END) AS deworming_count,
    MAX(hr.date) AS last_health_event,
    MAX(CASE WHEN hr.type = 'Vaccination' THEN hr.date END) AS last_vaccination,
    MAX(CASE WHEN hr.type = 'Deworming' THEN hr.date END) AS last_deworming
FROM public.animals a
LEFT JOIN public.health_records hr ON a.id = hr.animal_id
WHERE a.is_active = TRUE
GROUP BY a.id, a.tag_number, a.name, a.species, a.farm;

-- Program Feed Balance View
CREATE OR REPLACE VIEW v_program_feed_summary AS
SELECT 
    pfb.program,
    pfb.feed_type,
    pfb.allocated_quantity,
    pfb.consumed_quantity,
    pfb.remaining_quantity,
    pfb.unit,
    fi.unit_cost,
    (pfb.remaining_quantity * fi.unit_cost) AS remaining_value,
    pfb.last_allocation_date,
    pfb.last_consumption_date
FROM public.program_feed_balances pfb
LEFT JOIN public.feed_inventory fi ON pfb.feed_type = fi.feed_type;

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weight_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lactations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milk_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.breeding_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pregnancy_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_requisitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_requisition_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animal_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_feed_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poultry_flocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poultry_egg_production ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poultry_mortality ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semen_tanks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semen_straws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semen_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supply_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.income_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_tasks ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all active profiles"
    ON public.profiles FOR SELECT
    USING (is_active = TRUE);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

-- Animals policies
CREATE POLICY "Users can view animals in their programs/farms"
    ON public.animals FOR SELECT
    USING (
        is_active = TRUE AND (
            program = ANY(
                SELECT unnest(programs) FROM public.profiles WHERE id = auth.uid()
            ) OR
            farm = ANY(
                SELECT unnest(farms) FROM public.profiles WHERE id = auth.uid()
            ) OR
            EXISTS (
                SELECT 1 FROM public.profiles 
                WHERE id = auth.uid() AND role = 'Admin'
            )
        )
    );

CREATE POLICY "Authorized users can insert animals"
    ON public.animals FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() 
            AND role IN ('Admin', 'Farm Manager', 'Veterinarian')
        )
    );

CREATE POLICY "Authorized users can update animals"
    ON public.animals FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() 
            AND role IN ('Admin', 'Farm Manager', 'Veterinarian')
        )
    );

-- Health records policies
CREATE POLICY "Users can view health records for accessible animals"
    ON public.health_records FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.animals a
            INNER JOIN public.profiles p ON p.id = auth.uid()
            WHERE a.id = animal_id 
            AND (
                a.program = ANY(p.programs) OR
                a.farm = ANY(p.farms) OR
                p.role = 'Admin'
            )
        )
    );

CREATE POLICY "Authorized users can insert health records"
    ON public.health_records FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() 
            AND role IN ('Admin', 'Veterinarian', 'Technician', 'Farm Manager')
        )
    );

-- Feed management policies
CREATE POLICY "Users can view feed requisitions for their programs"
    ON public.feed_requisitions FOR SELECT
    USING (
        program = ANY(
            SELECT unnest(programs) FROM public.profiles WHERE id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

CREATE POLICY "Users can create feed requisitions for their programs"
    ON public.feed_requisitions FOR INSERT
    WITH CHECK (
        program = ANY(
            SELECT unnest(programs) FROM public.profiles WHERE id = auth.uid()
        )
    );

-- Notifications policies
CREATE POLICY "Users can view own notifications"
    ON public.notifications FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
    ON public.notifications FOR UPDATE
    USING (user_id = auth.uid());

-- System settings policies
CREATE POLICY "All users can view public settings"
    ON public.system_settings FOR SELECT
    USING (is_public = TRUE OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

CREATE POLICY "Only admins can modify settings"
    ON public.system_settings FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function to get animal age in months
CREATE OR REPLACE FUNCTION get_animal_age_months(animal_birth_date DATE)
RETURNS INTEGER AS $$
BEGIN
    RETURN EXTRACT(YEAR FROM AGE(CURRENT_DATE, animal_birth_date)) * 12 + 
           EXTRACT(MONTH FROM AGE(CURRENT_DATE, animal_birth_date));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to calculate expected due date
CREATE OR REPLACE FUNCTION calculate_due_date(
    breeding_date DATE,
    animal_species species_type
)
RETURNS DATE AS $$
DECLARE
    gestation_days INTEGER;
BEGIN
    -- Gestation periods by species (average)
    gestation_days := CASE animal_species
        WHEN 'Cattle' THEN 283
        WHEN 'Goat' THEN 150
        WHEN 'Sheep' THEN 147
        ELSE NULL
    END;
    
    RETURN breeding_date + gestation_days;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to search animals
CREATE OR REPLACE FUNCTION search_animals(search_term TEXT)
RETURNS TABLE (
    id UUID,
    tag_number TEXT,
    name TEXT,
    species species_type,
    breed TEXT,
    farm farm_type,
    program program_type
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        a.id,
        a.tag_number,
        a.name,
        a.species,
        a.breed,
        a.farm,
        a.program
    FROM public.animals a
    WHERE a.is_active = TRUE
    AND (
        a.tag_number ILIKE '%' || search_term || '%' OR
        a.name ILIKE '%' || search_term || '%' OR
        a.breed ILIKE '%' || search_term || '%'
    )
    ORDER BY a.tag_number;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- INITIAL DATA SETUP
-- =====================================================

-- Insert default system settings
INSERT INTO public.system_settings (key, value, data_type, description, category, is_public) VALUES
('system_name', '"KALRO Livestock Management System"', 'string', 'System name', 'general', true),
('system_version', '"2.0.0"', 'string', 'System version', 'general', true),
('default_currency', '"KES"', 'string', 'Default currency', 'financial', true),
('gestation_cattle_days', '283', 'integer', 'Average gestation period for cattle', 'breeding', false),
('gestation_goat_days', '150', 'integer', 'Average gestation period for goats', 'breeding', false),
('gestation_sheep_days', '147', 'integer', 'Average gestation period for sheep', 'breeding', false),
('notification_email_enabled', 'true', 'boolean', 'Enable email notifications', 'notifications', false),
('low_stock_threshold_percentage', '20', 'integer', 'Low stock threshold percentage', 'inventory', false)
ON CONFLICT (key) DO NOTHING;

-- =====================================================
-- SCHEMA VERSION TRACKING
-- =====================================================

CREATE TABLE IF NOT EXISTS public.schema_versions (
    id SERIAL PRIMARY KEY,
    version TEXT NOT NULL,
    description TEXT,
    applied_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.schema_versions (version, description) VALUES
('2.0.0', 'Comprehensive schema with all form fields');

-- =====================================================
-- END OF SCHEMA
-- =====================================================
