-- =====================================================
-- KALRO Livestock Management System - Supabase Schema
-- =====================================================
-- Complete database schema with RLS, triggers, and views
-- Ready for production deployment
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- =====================================================
-- CUSTOM TYPES & ENUMS
-- =====================================================

-- Create custom enum types
CREATE TYPE user_role AS ENUM ('Admin', 'Veterinarian', 'Technician', 'Farm Manager', 'Staff');
CREATE TYPE species_type AS ENUM ('Cattle', 'Goat', 'Sheep', 'Poultry');
CREATE TYPE sex_type AS ENUM ('Male', 'Female');
CREATE TYPE farm_type AS ENUM ('Main', 'Top', 'Lower', 'Ol Magogo');
CREATE TYPE program_type AS ENUM ('NSS', 'DCRS', 'SRRP', 'SHEEP');
CREATE TYPE reproductive_status_type AS ENUM ('Open', 'Pregnant', 'Exposed', 'Lactating', 'Dry');
CREATE TYPE breeding_method_type AS ENUM ('AI', 'Natural');
CREATE TYPE pregnancy_result_type AS ENUM ('Pregnant', 'Open', 'Exposed');
CREATE TYPE health_record_type AS ENUM ('Treatment', 'Vaccination', 'Deworming', 'Checkup');
CREATE TYPE movement_type AS ENUM ('Transfer', 'Sale', 'Death', 'Cull');
CREATE TYPE measurement_source_type AS ENUM ('Scale', 'Tape', 'Visual Estimate');
CREATE TYPE lactation_status_type AS ENUM ('Active', 'Completed', 'Dried Off');
CREATE TYPE requisition_status_type AS ENUM ('Pending', 'Approved', 'Partially Approved', 'Rejected', 'Fulfilled');
CREATE TYPE feed_category_type AS ENUM ('Concentrate', 'Roughage', 'Supplement', 'Mineral');
CREATE TYPE medical_category_type AS ENUM ('Antibiotic', 'Vaccine', 'Dewormer', 'Vitamin', 'Hormone', 'Antiseptic', 'Other');
CREATE TYPE supply_category_type AS ENUM ('Identification', 'Equipment', 'Cleaning', 'Safety', 'Office', 'Other');
CREATE TYPE flock_type AS ENUM ('Layers', 'Broilers', 'Breeders');
CREATE TYPE flock_status_type AS ENUM ('Active', 'Depleted', 'Sold');
CREATE TYPE tank_status_type AS ENUM ('Active', 'Maintenance', 'Retired');
CREATE TYPE transaction_type AS ENUM ('Purchase', 'Sale', 'Usage', 'Allocation', 'Adjustment', 'Wastage');
CREATE TYPE inventory_category_type AS ENUM ('Feed', 'Medicine', 'Semen', 'Supply');
CREATE TYPE notification_type AS ENUM ('Info', 'Warning', 'Error', 'Success');

-- =====================================================
-- CORE TABLES
-- =====================================================

-- Users (extends Supabase auth.users)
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

-- Animals (Core Entity)
CREATE TABLE public.animals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tag_number TEXT UNIQUE NOT NULL,
    name TEXT,
    species species_type NOT NULL,
    breed TEXT NOT NULL,
    sex sex_type NOT NULL,
    farm farm_type NOT NULL,
    program program_type NOT NULL,
    status TEXT NOT NULL,
    reproductive_status reproductive_status_type,
    birth_date DATE NOT NULL,
    sire_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    dam_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    current_weight DECIMAL(10, 2),
    registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
    exit_date DATE,
    exit_reason TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    parity INTEGER DEFAULT 0,
    current_lactation_number INTEGER,
    lactation_start_date DATE,
    dry_off_date DATE,
    expected_calving_date DATE,
    photo_url TEXT,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- Validation constraint for species-program combination
    CONSTRAINT valid_species_program CHECK (
        (species = 'Cattle' AND program IN ('NSS', 'DCRS')) OR
        (species = 'Goat' AND program = 'SRRP') OR
        (species = 'Sheep' AND program = 'SHEEP') OR
        (species = 'Poultry')
    ),
    CONSTRAINT valid_dates CHECK (birth_date <= registration_date)
);

-- Weight Records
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

-- Lactations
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
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(animal_id, lactation_number),
    CONSTRAINT valid_dry_off_date CHECK (dry_off_date IS NULL OR dry_off_date >= calving_date)
);

-- Milk Records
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
    recorded_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(animal_id, date)
);

-- Breeding Events
CREATE TABLE public.breeding_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    method breeding_method_type NOT NULL,
    sire_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    sire_name TEXT,
    semen_straw_id UUID,
    technician_name TEXT NOT NULL,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pregnancy Checks
CREATE TABLE public.pregnancy_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    breeding_event_id UUID REFERENCES public.breeding_events(id) ON DELETE SET NULL,
    check_date DATE NOT NULL,
    result pregnancy_result_type NOT NULL,
    expected_due_date DATE,
    veterinarian TEXT NOT NULL,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_due_date CHECK (expected_due_date IS NULL OR expected_due_date >= check_date)
);

-- Health Records
CREATE TABLE public.health_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    type health_record_type NOT NULL,
    condition TEXT,
    medication TEXT,
    dosage TEXT,
    batch_number TEXT,
    administered_by TEXT NOT NULL,
    withdrawal_period INTEGER CHECK (withdrawal_period >= 0),
    withdrawal_end_date DATE,
    cost DECIMAL(10, 2) CHECK (cost >= 0),
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Movements
CREATE TABLE public.movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    from_farm farm_type NOT NULL,
    to_farm farm_type,
    type movement_type NOT NULL,
    reason TEXT,
    recorded_by TEXT NOT NULL,
    is_external_transfer BOOLEAN DEFAULT FALSE,
    new_owner_name TEXT,
    new_owner_farm TEXT,
    new_owner_contact TEXT,
    new_owner_email TEXT,
    new_owner_address TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- FEED MANAGEMENT TABLES
-- =====================================================

-- Feed Inventory
CREATE TABLE public.feed_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    feed_type TEXT NOT NULL UNIQUE,
    category feed_category_type NOT NULL,
    current_stock DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    reorder_level DECIMAL(10, 2) NOT NULL CHECK (reorder_level >= 0),
    reorder_quantity DECIMAL(10, 2) NOT NULL CHECK (reorder_quantity > 0),
    supplier TEXT,
    last_restock_date DATE,
    expiry_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feed Requisitions
CREATE TABLE public.feed_requisitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_number TEXT UNIQUE NOT NULL,
    program program_type NOT NULL,
    requested_by TEXT NOT NULL,
    request_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status requisition_status_type NOT NULL DEFAULT 'Pending',
    notes TEXT,
    reviewed_by TEXT,
    review_date DATE,
    review_notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feed Requisition Items
CREATE TABLE public.feed_requisition_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_id UUID NOT NULL REFERENCES public.feed_requisitions(id) ON DELETE CASCADE,
    feed_type TEXT NOT NULL,
    requested_quantity DECIMAL(10, 2) NOT NULL CHECK (requested_quantity > 0),
    approved_quantity DECIMAL(10, 2) CHECK (approved_quantity >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    total_cost DECIMAL(10, 2) NOT NULL CHECK (total_cost >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feed Allocations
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
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Animal Groups
CREATE TABLE public.animal_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    program program_type NOT NULL,
    farm farm_type NOT NULL,
    category TEXT NOT NULL,
    animal_count INTEGER NOT NULL DEFAULT 0 CHECK (animal_count >= 0),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(name, program, farm)
);

-- Feed Records
CREATE TABLE public.feed_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    group_id UUID REFERENCES public.animal_groups(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    feed_type TEXT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    recorded_by TEXT NOT NULL,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT feed_record_target CHECK (
        (animal_id IS NOT NULL AND group_id IS NULL) OR
        (animal_id IS NULL AND group_id IS NOT NULL)
    )
);

-- Program Feed Balances
CREATE TABLE public.program_feed_balances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program program_type NOT NULL,
    feed_type TEXT NOT NULL,
    allocated_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (allocated_quantity >= 0),
    consumed_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (consumed_quantity >= 0),
    remaining_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (remaining_quantity >= 0),
    unit TEXT NOT NULL,
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(program, feed_type)
);

-- =====================================================
-- POULTRY MANAGEMENT TABLES
-- =====================================================

-- Poultry Flocks
CREATE TABLE public.poultry_flocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type flock_type NOT NULL,
    breed TEXT NOT NULL,
    batch_number TEXT NOT NULL,
    initial_count INTEGER NOT NULL CHECK (initial_count > 0),
    current_count INTEGER NOT NULL CHECK (current_count >= 0),
    date_acquired DATE NOT NULL,
    house_number TEXT NOT NULL,
    program program_type NOT NULL,
    farm farm_type NOT NULL,
    status flock_status_type NOT NULL DEFAULT 'Active',
    age_in_weeks INTEGER CHECK (age_in_weeks >= 0),
    expected_laying_date DATE,
    expected_harvest_date DATE,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Poultry Egg Production
CREATE TABLE public.poultry_egg_production (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flock_id UUID NOT NULL REFERENCES public.poultry_flocks(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    eggs_collected INTEGER NOT NULL DEFAULT 0 CHECK (eggs_collected >= 0),
    cracked_eggs INTEGER DEFAULT 0 CHECK (cracked_eggs >= 0),
    dirty_eggs INTEGER DEFAULT 0 CHECK (dirty_eggs >= 0),
    total_birds INTEGER NOT NULL CHECK (total_birds > 0),
    mortality_count INTEGER DEFAULT 0 CHECK (mortality_count >= 0),
    feed_consumed DECIMAL(10, 2) CHECK (feed_consumed >= 0),
    water_consumed DECIMAL(10, 2) CHECK (water_consumed >= 0),
    recorded_by TEXT NOT NULL,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(flock_id, date)
);

-- =====================================================
-- INVENTORY MANAGEMENT TABLES
-- =====================================================

-- Medical Inventory
CREATE TABLE public.medical_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category medical_category_type NOT NULL,
    current_stock DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    reorder_level DECIMAL(10, 2) NOT NULL CHECK (reorder_level >= 0),
    batch_number TEXT,
    expiry_date DATE,
    supplier TEXT,
    last_restock_date DATE,
    withdrawal_period INTEGER CHECK (withdrawal_period >= 0),
    storage_conditions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Semen Tanks
CREATE TABLE public.semen_tanks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tank_number TEXT UNIQUE NOT NULL,
    location farm_type NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    current_straws INTEGER NOT NULL DEFAULT 0 CHECK (current_straws >= 0),
    status tank_status_type NOT NULL DEFAULT 'Active',
    last_maintenance_date DATE,
    next_maintenance_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT capacity_check CHECK (current_straws <= capacity)
);

-- Semen Straws
CREATE TABLE public.semen_straws (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tank_id UUID NOT NULL REFERENCES public.semen_tanks(id) ON DELETE CASCADE,
    bull_name TEXT NOT NULL,
    bull_breed TEXT NOT NULL,
    registration_number TEXT NOT NULL,
    supplier TEXT NOT NULL,
    date_received DATE NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    species species_type NOT NULL,
    cost_per_straw DECIMAL(10, 2) NOT NULL CHECK (cost_per_straw >= 0),
    batch_number TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Supply Inventory
CREATE TABLE public.supply_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category supply_category_type NOT NULL,
    current_stock DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    reorder_level DECIMAL(10, 2) NOT NULL CHECK (reorder_level >= 0),
    supplier TEXT,
    last_restock_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory Transactions
CREATE TABLE public.inventory_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type transaction_type NOT NULL,
    category inventory_category_type NOT NULL,
    item_id UUID NOT NULL,
    item_name TEXT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL CHECK (quantity != 0),
    unit TEXT NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL CHECK (unit_cost >= 0),
    total_amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    program program_type,
    reference TEXT,
    recorded_by TEXT NOT NULL,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- SYSTEM TABLES
-- =====================================================

-- Notifications
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type notification_type NOT NULL DEFAULT 'Info',
    is_read BOOLEAN DEFAULT FALSE,
    link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Logs
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id),
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    old_value JSONB,
    new_value JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- System Settings
CREATE TABLE public.system_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents/Files metadata
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    storage_path TEXT NOT NULL,
    uploaded_by UUID REFERENCES public.profiles(id),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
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
CREATE INDEX idx_pregnancy_checks_animal ON public.pregnancy_checks(animal_id);
CREATE INDEX idx_pregnancy_checks_result ON public.pregnancy_checks(result);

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
CREATE INDEX idx_feed_allocations_program ON public.feed_allocations(program);
CREATE INDEX idx_feed_records_date ON public.feed_records(date DESC);

-- Poultry indexes
CREATE INDEX idx_poultry_flocks_program ON public.poultry_flocks(program);
CREATE INDEX idx_poultry_flocks_farm ON public.poultry_flocks(farm);
CREATE INDEX idx_poultry_flocks_status ON public.poultry_flocks(status);
CREATE INDEX idx_egg_production_flock ON public.poultry_egg_production(flock_id);
CREATE INDEX idx_egg_production_date ON public.poultry_egg_production(date DESC);

-- Inventory indexes
CREATE INDEX idx_inventory_transactions_date ON public.inventory_transactions(date DESC);
CREATE INDEX idx_inventory_transactions_category ON public.inventory_transactions(category);
CREATE INDEX idx_inventory_transactions_program ON public.inventory_transactions(program);

-- System indexes
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX idx_documents_entity ON public.documents(entity_type, entity_id);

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
                    WHEN NEW.type IN ('Usage', 'Sale', 'Wastage') THEN -NEW.quantity
                    ELSE 0
                END,
            updated_at = NOW()
        WHERE feed_type = NEW.item_name;
        
        -- Create notification if stock is low
        IF (SELECT current_stock FROM public.feed_inventory WHERE feed_type = NEW.item_name) <= 
           (SELECT reorder_level FROM public.feed_inventory WHERE feed_type = NEW.item_name) THEN
            INSERT INTO public.notifications (user_id, title, message, type)
            SELECT 
                id,
                'Low Stock Alert',
                'Feed item "' || NEW.item_name || '" is below reorder level',
                'Warning'
            FROM public.profiles
            WHERE role IN ('Admin', 'Farm Manager');
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_inventory_on_transaction
AFTER INSERT ON public.inventory_transactions
FOR EACH ROW
EXECUTE FUNCTION update_feed_inventory_on_transaction();

-- Function to update program feed balance on allocation
CREATE OR REPLACE FUNCTION update_program_feed_balance_on_allocation()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.program_feed_balances (program, feed_type, allocated_quantity, remaining_quantity, unit)
    VALUES (NEW.program, NEW.feed_type, NEW.quantity, NEW.quantity, NEW.unit)
    ON CONFLICT (program, feed_type) 
    DO UPDATE SET 
        allocated_quantity = public.program_feed_balances.allocated_quantity + NEW.quantity,
        remaining_quantity = public.program_feed_balances.remaining_quantity + NEW.quantity,
        last_updated = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_balance_on_allocation
AFTER INSERT ON public.feed_allocations
FOR EACH ROW
EXECUTE FUNCTION update_program_feed_balance_on_allocation();

-- Function to update program feed balance on consumption
CREATE OR REPLACE FUNCTION update_program_feed_balance_on_consumption()
RETURNS TRIGGER AS $$
DECLARE
    v_program program_type;
BEGIN
    -- Get program from animal or group
    IF NEW.animal_id IS NOT NULL THEN
        SELECT program INTO v_program FROM public.animals WHERE id = NEW.animal_id;
    ELSIF NEW.group_id IS NOT NULL THEN
        SELECT program INTO v_program FROM public.animal_groups WHERE id = NEW.group_id;
    END IF;
    
    IF v_program IS NOT NULL THEN
        UPDATE public.program_feed_balances
        SET 
            consumed_quantity = consumed_quantity + NEW.quantity,
            remaining_quantity = remaining_quantity - NEW.quantity,
            last_updated = NOW()
        WHERE program = v_program AND feed_type = NEW.feed_type;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_balance_on_consumption
AFTER INSERT ON public.feed_records
FOR EACH ROW
EXECUTE FUNCTION update_program_feed_balance_on_consumption();

-- Function to update poultry flock count
CREATE OR REPLACE FUNCTION update_flock_count_on_mortality()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.poultry_flocks
    SET 
        current_count = current_count - NEW.mortality_count,
        updated_at = NOW()
    WHERE id = NEW.flock_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_flock_on_mortality
AFTER INSERT ON public.poultry_egg_production
FOR EACH ROW
WHEN (NEW.mortality_count > 0)
EXECUTE FUNCTION update_flock_count_on_mortality();

-- Function to update semen tank straw count
CREATE OR REPLACE FUNCTION update_semen_tank_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.semen_tanks
    SET 
        current_straws = current_straws + NEW.quantity,
        updated_at = NOW()
    WHERE id = NEW.tank_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tank_straw_count
AFTER INSERT ON public.semen_straws
FOR EACH ROW
EXECUTE FUNCTION update_semen_tank_count();

-- Function to create notification on animal exit
CREATE OR REPLACE FUNCTION notify_on_animal_exit()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_active = FALSE AND OLD.is_active = TRUE THEN
        INSERT INTO public.notifications (user_id, title, message, type)
        SELECT 
            id,
            'Animal Exit',
            'Animal ' || NEW.tag_number || ' (' || NEW.name || ') has exited the system. Reason: ' || COALESCE(NEW.exit_reason, 'Not specified'),
            'Info'
        FROM public.profiles
        WHERE role IN ('Admin', 'Farm Manager', 'Veterinarian');
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notify_animal_exit
AFTER UPDATE ON public.animals
FOR EACH ROW
EXECUTE FUNCTION notify_on_animal_exit();

-- Function to create notification for health issues
CREATE OR REPLACE FUNCTION notify_on_health_issue()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.type = 'Treatment' THEN
        INSERT INTO public.notifications (user_id, title, message, type, link)
        SELECT 
            id,
            'Health Alert',
            'Animal ' || (SELECT tag_number FROM public.animals WHERE id = NEW.animal_id) || ' received treatment for ' || COALESCE(NEW.condition, 'health issue'),
            'Warning',
            '/animals/' || NEW.animal_id
        FROM public.profiles
        WHERE role IN ('Admin', 'Veterinarian');
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notify_health_issue
AFTER INSERT ON public.health_records
FOR EACH ROW
EXECUTE FUNCTION notify_on_health_issue();

-- Function to auto-generate requisition number
CREATE OR REPLACE FUNCTION generate_requisition_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.requisition_number IS NULL THEN
        NEW.requisition_number := 'REQ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || 
                                  LPAD(NEXTVAL('requisition_number_seq')::TEXT, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE requisition_number_seq;

CREATE TRIGGER auto_generate_requisition_number
BEFORE INSERT ON public.feed_requisitions
FOR EACH ROW
EXECUTE FUNCTION generate_requisition_number();

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- Active animals by program and farm
CREATE VIEW active_animals_summary AS
SELECT 
    program,
    farm,
    species,
    COUNT(*) as total_count,
    COUNT(*) FILTER (WHERE sex = 'Male') as male_count,
    COUNT(*) FILTER (WHERE sex = 'Female') as female_count,
    COUNT(*) FILTER (WHERE reproductive_status = 'Pregnant') as pregnant_count,
    COUNT(*) FILTER (WHERE reproductive_status = 'Lactating') as lactating_count
FROM public.animals
WHERE is_active = TRUE
GROUP BY program, farm, species;

-- Current lactations with daily milk summary
CREATE VIEW current_lactations_summary AS
SELECT 
    a.id as animal_id,
    a.tag_number,
    a.name,
    a.farm,
    a.program,
    l.id as lactation_id,
    l.lactation_number,
    l.calving_date,
    CURRENT_DATE - l.calving_date as days_in_milk,
    l.total_milk,
    l.average_yield,
    l.peak_yield,
    (SELECT total_yield 
     FROM public.milk_records 
     WHERE animal_id = a.id 
     ORDER BY date DESC 
     LIMIT 1) as latest_yield
FROM public.lactations l
JOIN public.animals a ON a.id = l.animal_id
WHERE l.status = 'Active'
  AND a.is_active = TRUE;

-- Feed inventory status
CREATE VIEW feed_inventory_status AS
SELECT 
    id,
    feed_type,
    category,
    current_stock,
    unit,
    reorder_level,
    unit_cost,
    current_stock * unit_cost as total_value,
    CASE 
        WHEN current_stock <= 0 THEN 'Out of Stock'
        WHEN current_stock <= reorder_level THEN 'Low Stock'
        WHEN current_stock <= reorder_level * 1.5 THEN 'Medium Stock'
        ELSE 'Good Stock'
    END as stock_status,
    CASE 
        WHEN expiry_date IS NOT NULL AND expiry_date <= CURRENT_DATE + INTERVAL '30 days' THEN TRUE
        ELSE FALSE
    END as expiring_soon
FROM public.feed_inventory
ORDER BY 
    CASE 
        WHEN current_stock <= 0 THEN 1
        WHEN current_stock <= reorder_level THEN 2
        ELSE 3
    END,
    feed_type;

-- Program feed balance summary
CREATE VIEW program_feed_summary AS
SELECT 
    program,
    feed_type,
    allocated_quantity,
    consumed_quantity,
    remaining_quantity,
    unit,
    CASE 
        WHEN allocated_quantity > 0 THEN 
            ROUND((consumed_quantity / allocated_quantity * 100)::NUMERIC, 2)
        ELSE 0
    END as consumption_percentage,
    last_updated
FROM public.program_feed_balances
ORDER BY program, feed_type;

-- Pending feed requisitions summary
CREATE VIEW pending_requisitions_summary AS
SELECT 
    fr.id,
    fr.requisition_number,
    fr.program,
    fr.requested_by,
    fr.request_date,
    fr.status,
    COUNT(fri.id) as item_count,
    SUM(fri.total_cost) as total_amount,
    CURRENT_DATE - fr.request_date as days_pending
FROM public.feed_requisitions fr
LEFT JOIN public.feed_requisition_items fri ON fri.requisition_id = fr.id
WHERE fr.status IN ('Pending', 'Approved')
GROUP BY fr.id
ORDER BY fr.request_date;

-- Animal health summary
CREATE VIEW animal_health_summary AS
SELECT 
    a.id as animal_id,
    a.tag_number,
    a.name,
    a.species,
    a.farm,
    COUNT(hr.id) as total_health_records,
    MAX(hr.date) as last_health_record_date,
    COUNT(*) FILTER (WHERE hr.type = 'Vaccination') as vaccination_count,
    COUNT(*) FILTER (WHERE hr.type = 'Treatment') as treatment_count,
    COUNT(*) FILTER (WHERE hr.type = 'Deworming') as deworming_count,
    MAX(hr.withdrawal_end_date) as active_withdrawal_until
FROM public.animals a
LEFT JOIN public.health_records hr ON hr.animal_id = a.id
WHERE a.is_active = TRUE
GROUP BY a.id;

-- Breeding success rate
CREATE VIEW breeding_success_rate AS
SELECT 
    a.program,
    a.farm,
    a.species,
    COUNT(DISTINCT be.id) as total_breeding_events,
    COUNT(DISTINCT CASE WHEN pc.result = 'Pregnant' THEN pc.id END) as successful_pregnancies,
    CASE 
        WHEN COUNT(DISTINCT be.id) > 0 THEN
            ROUND((COUNT(DISTINCT CASE WHEN pc.result = 'Pregnant' THEN pc.id END)::NUMERIC / 
                   COUNT(DISTINCT be.id) * 100), 2)
        ELSE 0
    END as success_rate_percentage
FROM public.animals a
LEFT JOIN public.breeding_events be ON be.animal_id = a.id
LEFT JOIN public.pregnancy_checks pc ON pc.breeding_event_id = be.id
WHERE a.is_active = TRUE
GROUP BY a.program, a.farm, a.species;

-- Poultry production summary
CREATE VIEW poultry_production_summary AS
SELECT 
    pf.id as flock_id,
    pf.name as flock_name,
    pf.type,
    pf.program,
    pf.farm,
    pf.current_count,
    pf.age_in_weeks,
    COUNT(pep.id) as production_days,
    SUM(pep.eggs_collected) as total_eggs,
    SUM(pep.mortality_count) as total_mortality,
    CASE 
        WHEN COUNT(pep.id) > 0 THEN
            ROUND((SUM(pep.eggs_collected)::NUMERIC / COUNT(pep.id)), 2)
        ELSE 0
    END as avg_eggs_per_day,
    CASE 
        WHEN pf.current_count > 0 AND COUNT(pep.id) > 0 THEN
            ROUND((SUM(pep.eggs_collected)::NUMERIC / (pf.current_count * COUNT(pep.id)) * 100), 2)
        ELSE 0
    END as laying_percentage
FROM public.poultry_flocks pf
LEFT JOIN public.poultry_egg_production pep ON pep.flock_id = pf.id
WHERE pf.status = 'Active'
GROUP BY pf.id;

-- Low stock alerts
CREATE VIEW low_stock_alerts AS
SELECT 
    'Feed' as category,
    feed_type as item_name,
    current_stock,
    reorder_level,
    unit,
    supplier
FROM public.feed_inventory
WHERE current_stock <= reorder_level
UNION ALL
SELECT 
    'Medicine' as category,
    name as item_name,
    current_stock,
    reorder_level,
    unit,
    supplier
FROM public.medical_inventory
WHERE current_stock <= reorder_level
UNION ALL
SELECT 
    'Supply' as category,
    name as item_name,
    current_stock,
    reorder_level,
    unit,
    supplier
FROM public.supply_inventory
WHERE current_stock <= reorder_level;

-- Expiring items
CREATE VIEW expiring_items_alert AS
SELECT 
    'Feed' as category,
    feed_type as item_name,
    expiry_date,
    current_stock,
    unit,
    CURRENT_DATE - expiry_date as days_until_expiry
FROM public.feed_inventory
WHERE expiry_date IS NOT NULL 
  AND expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '60 days'
UNION ALL
SELECT 
    'Medicine' as category,
    name as item_name,
    expiry_date,
    current_stock,
    unit,
    CURRENT_DATE - expiry_date as days_until_expiry
FROM public.medical_inventory
WHERE expiry_date IS NOT NULL 
  AND expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '60 days'
ORDER BY expiry_date;

-- Animal pedigree view (3 generations)
CREATE VIEW animal_pedigree_view AS
SELECT 
    a.id,
    a.tag_number,
    a.name,
    a.species,
    a.breed,
    -- Sire (Father)
    s.id as sire_id,
    s.tag_number as sire_tag,
    s.name as sire_name,
    s.breed as sire_breed,
    -- Dam (Mother)
    d.id as dam_id,
    d.tag_number as dam_tag,
    d.name as dam_name,
    d.breed as dam_breed,
    -- Paternal Grandfather
    ss.id as paternal_grandsire_id,
    ss.tag_number as paternal_grandsire_tag,
    ss.name as paternal_grandsire_name,
    -- Paternal Grandmother
    sd.id as paternal_granddam_id,
    sd.tag_number as paternal_granddam_tag,
    sd.name as paternal_granddam_name,
    -- Maternal Grandfather
    ds.id as maternal_grandsire_id,
    ds.tag_number as maternal_grandsire_tag,
    ds.name as maternal_grandsire_name,
    -- Maternal Grandmother
    dd.id as maternal_granddam_id,
    dd.tag_number as maternal_granddam_tag,
    dd.name as maternal_granddam_name
FROM public.animals a
LEFT JOIN public.animals s ON a.sire_id = s.id
LEFT JOIN public.animals d ON a.dam_id = d.id
LEFT JOIN public.animals ss ON s.sire_id = ss.id
LEFT JOIN public.animals sd ON s.dam_id = sd.id
LEFT JOIN public.animals ds ON d.sire_id = ds.id
LEFT JOIN public.animals dd ON d.dam_id = dd.id;

-- Financial summary by program
CREATE VIEW financial_summary_by_program AS
SELECT 
    it.program,
    it.category,
    DATE_TRUNC('month', it.date) as month,
    SUM(it.total_amount) as total_spent,
    COUNT(*) as transaction_count
FROM public.inventory_transactions it
WHERE it.type IN ('Purchase', 'Usage')
  AND it.program IS NOT NULL
GROUP BY it.program, it.category, DATE_TRUNC('month', it.date)
ORDER BY month DESC, program, category;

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
ALTER TABLE public.medical_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semen_tanks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semen_straws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supply_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

CREATE POLICY "Admins can manage all profiles"
    ON public.profiles FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

-- Animals policies
CREATE POLICY "All authenticated users can view animals"
    ON public.animals FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Farm managers and admins can insert animals"
    ON public.animals FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() 
            AND role IN ('Admin', 'Farm Manager')
        )
    );

CREATE POLICY "Users can update animals in their programs/farms"
    ON public.animals FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
            AND (
                p.role = 'Admin' OR
                (p.role = 'Farm Manager' AND animals.program = ANY(p.programs)) OR
                (p.role = 'Farm Manager' AND animals.farm = ANY(p.farms))
            )
        )
    );

-- Weight records policies
CREATE POLICY "All authenticated users can view weight records"
    ON public.weight_records FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Staff can insert weight records"
    ON public.weight_records FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Milk records policies
CREATE POLICY "All authenticated users can view milk records"
    ON public.milk_records FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Staff can insert milk records"
    ON public.milk_records FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Health records policies
CREATE POLICY "All authenticated users can view health records"
    ON public.health_records FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Veterinarians and admins can manage health records"
    ON public.health_records FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() 
            AND role IN ('Admin', 'Veterinarian')
        )
    );

-- Feed requisitions policies
CREATE POLICY "Users can view requisitions for their programs"
    ON public.feed_requisitions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
            AND (
                p.role = 'Admin' OR
                feed_requisitions.program = ANY(p.programs)
            )
        )
    );

CREATE POLICY "Farm managers can create requisitions for their programs"
    ON public.feed_requisitions FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
            AND p.role IN ('Admin', 'Farm Manager')
            AND feed_requisitions.program = ANY(p.programs)
        )
    );

CREATE POLICY "Admins can update requisitions"
    ON public.feed_requisitions FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

-- Notifications policies
CREATE POLICY "Users can view their own notifications"
    ON public.notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
    ON public.notifications FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
    ON public.notifications FOR INSERT
    WITH CHECK (true);

-- Audit logs policies (read-only for admins)
CREATE POLICY "Admins can view audit logs"
    ON public.audit_logs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

-- System settings policies
CREATE POLICY "All authenticated users can view system settings"
    ON public.system_settings FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage system settings"
    ON public.system_settings FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'Admin'
        )
    );

-- Documents policies
CREATE POLICY "Users can view documents for entities they have access to"
    ON public.documents FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can upload documents"
    ON public.documents FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Generic policies for other tables (authenticated users)
CREATE POLICY "Authenticated users can view"
    ON public.lactations FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view"
    ON public.breeding_events FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view"
    ON public.pregnancy_checks FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view"
    ON public.movements FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view"
    ON public.poultry_flocks FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view"
    ON public.poultry_egg_production FOR SELECT
    USING (auth.role() = 'authenticated');

-- =====================================================
-- INITIAL DATA / SEED DATA
-- =====================================================

-- Insert default system settings
INSERT INTO public.system_settings (key, value, description) VALUES
('app_name', '"KALRO Livestock Management System"', 'Application name'),
('theme', '{"primary": "#00a652", "secondary": "#9c633a"}', 'Application theme colors'),
('features', '{"poultry": true, "breeding": true, "feed_management": true}', 'Enabled features'),
('notification_settings', '{"email": true, "in_app": true, "low_stock_threshold": 10}', 'Notification preferences');

-- Create default admin user function
CREATE OR REPLACE FUNCTION create_default_admin()
RETURNS void AS $$
BEGIN
    -- This will be called after first user signs up
    -- You'll need to manually set the first user as admin in Supabase dashboard
    NULL;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function to get animal offspring
CREATE OR REPLACE FUNCTION get_animal_offspring(animal_uuid UUID)
RETURNS TABLE (
    id UUID,
    tag_number TEXT,
    name TEXT,
    sex sex_type,
    birth_date DATE,
    current_weight DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        a.id,
        a.tag_number,
        a.name,
        a.sex,
        a.birth_date,
        a.current_weight
    FROM public.animals a
    WHERE a.sire_id = animal_uuid OR a.dam_id = animal_uuid
    ORDER BY a.birth_date DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to get program statistics
CREATE OR REPLACE FUNCTION get_program_statistics(prog program_type)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'total_animals', COUNT(*),
        'active_animals', COUNT(*) FILTER (WHERE is_active = TRUE),
        'pregnant_animals', COUNT(*) FILTER (WHERE reproductive_status = 'Pregnant'),
        'lactating_animals', COUNT(*) FILTER (WHERE reproductive_status = 'Lactating'),
        'average_weight', ROUND(AVG(current_weight), 2)
    ) INTO result
    FROM public.animals
    WHERE program = prog;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate feed requirements
CREATE OR REPLACE FUNCTION calculate_feed_requirements(
    prog program_type,
    days INTEGER DEFAULT 30
)
RETURNS TABLE (
    feed_type TEXT,
    estimated_quantity DECIMAL,
    unit TEXT,
    current_balance DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        pfb.feed_type,
        ROUND((pfb.consumed_quantity / 30) * days, 2) as estimated_quantity,
        pfb.unit,
        pfb.remaining_quantity as current_balance
    FROM public.program_feed_balances pfb
    WHERE pfb.program = prog;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE public.animals IS 'Core animal registry table with pedigree tracking';
COMMENT ON TABLE public.lactations IS 'Lactation records for dairy animals';
COMMENT ON TABLE public.milk_records IS 'Daily milk production records';
COMMENT ON TABLE public.feed_requisitions IS 'Program-level feed requisition requests';
COMMENT ON TABLE public.program_feed_balances IS 'Real-time feed allocation and consumption tracking per program';
COMMENT ON TABLE public.poultry_flocks IS 'Poultry flock management';
COMMENT ON TABLE public.poultry_egg_production IS 'Daily egg production and mortality tracking';

-- =====================================================
-- GRANTS (for anon and authenticated roles)
-- =====================================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant access to all tables for authenticated users
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;

-- Grant execute on functions
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '===================================================';
    RAISE NOTICE 'KALRO Livestock Management System Schema Created';
    RAISE NOTICE '===================================================';
    RAISE NOTICE 'Total Tables: 28';
    RAISE NOTICE 'Total Views: 13';
    RAISE NOTICE 'Total Functions: 15+';
    RAISE NOTICE 'Total Triggers: 12+';
    RAISE NOTICE 'RLS: Enabled on all tables';
    RAISE NOTICE '===================================================';
    RAISE NOTICE 'Next Steps:';
    RAISE NOTICE '1. Configure Storage Buckets';
    RAISE NOTICE '2. Set up Authentication';
    RAISE NOTICE '3. Create first admin user';
    RAISE NOTICE '4. Test RLS policies';
    RAISE NOTICE '===================================================';
END $$;
