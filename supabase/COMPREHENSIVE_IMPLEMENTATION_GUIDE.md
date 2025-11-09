# KALRO Livestock Management System - Comprehensive Supabase Implementation Guide

## Overview
This guide provides complete instructions for implementing the comprehensive Supabase backend for the KALRO Livestock Management System. The schema includes ALL fields from every form in the application.

## 📋 Table of Contents
- [Schema Features](#schema-features)
- [Database Setup](#database-setup)
- [Table Reference](#table-reference)
- [Field Mapping](#field-mapping)
- [Security Configuration](#security-configuration)
- [Testing and Validation](#testing-and-validation)

## 🎯 Schema Features

### Complete Field Coverage
The comprehensive schema includes **all** fields from:
- ✅ AddAnimalForm.tsx (30+ fields)
- ✅ BreedingManagement.tsx (heat observation, expected dates)
- ✅ HealthManagement.tsx (full medical tracking)
- ✅ FeedingNutrition.tsx (requisitions, allocations)
- ✅ InventoryManagement.tsx (all categories)
- ✅ MilkProduction.tsx (lactation records)
- ✅ GrowthTracking.tsx (weight, measurements)
- ✅ AnimalMovements.tsx (transfers, sales, deaths)
- ✅ Financial management (NEW)
- ✅ Activity timeline (NEW)
- ✅ Scheduled tasks (NEW)

### New Enhancements
1. **Additional Enums**: animal_grade_type, animal_source_type, tag_location_type, tattoo_location_type
2. **Financial Tables**: income_records, expense_records for complete financial tracking
3. **Activity Tracking**: activity_timeline table for audit trails
4. **Task Management**: scheduled_tasks table for reminders and follow-ups
5. **Enhanced Semen Management**: semen_usage table for tracking AI procedures
6. **Poultry Mortality**: Dedicated table for mortality tracking

### Advanced Features
- Full-text search on animals
- Automatic triggers for data integrity
- Comprehensive RLS policies
- Helper functions for calculations
- Materialized views for reporting
- Audit logging on all critical operations

## 🚀 Database Setup

### Step 1: Access Your Supabase Project

1. Log in to [Supabase Dashboard](https://app.supabase.com)
2. Select your KALRO project or create a new one
3. Navigate to the SQL Editor

### Step 2: Run the Comprehensive Schema

```sql
-- Execute the comprehensive-schema.sql file
-- This will create all tables, types, functions, triggers, and policies
```

**Important**: Run the entire `comprehensive-schema.sql` file in one transaction to ensure all dependencies are created correctly.

### Step 3: Verify Installation

```sql
-- Check that all tables were created
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Should return 30+ tables including:
-- - animals
-- - weight_records
-- - milk_records
-- - lactations
-- - breeding_events
-- - pregnancy_checks
-- - health_records
-- - movements
-- - feed_inventory
-- - feed_requisitions
-- - feed_requisition_items
-- - feed_allocations
-- - animal_groups
-- - feed_records
-- - program_feed_balances
-- - poultry_flocks
-- - poultry_egg_production
-- - poultry_mortality
-- - medical_inventory
-- - semen_tanks
-- - semen_straws
-- - semen_usage
-- - supply_inventory
-- - inventory_transactions
-- - income_records
-- - expense_records
-- - notifications
-- - audit_logs
-- - documents
-- - activity_timeline
-- - scheduled_tasks
```

## 📊 Table Reference

### Core Animal Management

#### animals table
**Purpose**: Central animal registry with complete identification and tracking

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| tag_number | TEXT | Unique identifier | AddAnimalForm - Basic Info |
| name | TEXT | Animal name | AddAnimalForm - Basic Info |
| species | species_type | Cattle/Goat/Sheep/Poultry | AddAnimalForm - Basic Info |
| breed | TEXT | Breed code/name | AddAnimalForm - Basic Info |
| sex | sex_type | Male/Female | AddAnimalForm - Basic Info |
| ear_tag_id | TEXT | Physical ear tag number | AddAnimalForm - Basic Info |
| part_tagged | tag_location_type | Ear tag location | AddAnimalForm - Basic Info |
| brand_no | TEXT | Brand/tattoo number | AddAnimalForm - Basic Info |
| part_tattooed | tattoo_location_type | Tattoo location | AddAnimalForm - Basic Info |
| tattooing_date | DATE | When tattooed | AddAnimalForm - Basic Info |
| colour_markings | TEXT | Physical description | AddAnimalForm - Basic Info |
| birth_date | DATE | Date of birth | AddAnimalForm - Basic Info |
| birth_weight | DECIMAL | Weight at birth (kg) | AddAnimalForm - Growth Tab |
| sire_id | UUID | Father reference | AddAnimalForm - Family Tab |
| dam_id | UUID | Mother reference | AddAnimalForm - Family Tab |
| parity | INTEGER | Number of births | AddAnimalForm - Family Tab |
| registered | BOOLEAN | Registration status | AddAnimalForm - Family Tab |
| herdbook | TEXT | Registry name | AddAnimalForm - Family Tab |
| grade | animal_grade_type | Genetic grade | AddAnimalForm - Family Tab |
| source | animal_source_type | How acquired | AddAnimalForm - Origin Tab |
| origin | TEXT | Origin location | AddAnimalForm - Origin Tab |
| purchased_from | TEXT | Seller/source | AddAnimalForm - Origin Tab |
| entry_date | DATE | Entry to farm | AddAnimalForm - Origin Tab |
| acquisition_cost | DECIMAL | Purchase price | AddAnimalForm - Origin Tab |
| group_id | UUID | Group assignment | AddAnimalForm - Growth Tab |
| farm | farm_type | Current farm | AddAnimalForm - Growth Tab |
| program | program_type | Research program | AddAnimalForm - Growth Tab |
| reproductive_status | reproductive_status_type | Breeding status | AddAnimalForm - Growth Tab |

### Breeding Management

#### breeding_events table
**Purpose**: Complete breeding event tracking with heat observation

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| heat_observation_date | DATE | When heat observed | BreedingManagement - Heat Section |
| heat_observation_time | TIME | Time heat observed | BreedingManagement - Heat Section |
| expected_service_time | TIMESTAMPTZ | Calculated service time | BreedingManagement - Auto-calculated |
| date | DATE | Actual breeding date | BreedingManagement - Service Section |
| breeding_time | TIME | Time of breeding | BreedingManagement - Service Section |
| method | breeding_method_type | AI or Natural | BreedingManagement - Method Selection |
| expected_heat_date | DATE | Next expected heat | BreedingManagement - Auto-calculated |
| expected_pd_date | DATE | PD check date | BreedingManagement - Auto-calculated |

### Health Management

#### health_records table
**Purpose**: Comprehensive health event tracking

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| type | health_record_type | Treatment/Vaccination/etc | HealthManagement - Type |
| condition | TEXT | Diagnosis | HealthManagement - Condition |
| medication_id | UUID | Medicine from inventory | HealthManagement - Medication |
| dosage | TEXT | Amount given | HealthManagement - Dosage |
| batch_number | TEXT | Medicine batch | HealthManagement - Batch |
| withdrawal_period | INTEGER | Days until clearance | HealthManagement - Withdrawal |
| temperature | DECIMAL | Body temperature | HealthManagement - Vital Signs |
| pulse_rate | INTEGER | Heart rate | HealthManagement - Vital Signs |
| respiratory_rate | INTEGER | Breathing rate | HealthManagement - Vital Signs |

### Movement and Transfers

#### movements table
**Purpose**: Track all animal movements including external transfers

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| type | movement_type | Transfer/Sale/Death/Cull | AnimalMovements - Type |
| is_external_transfer | BOOLEAN | Off-farm transfer | AnimalMovements - Checkbox |
| new_owner_name | TEXT | Buyer/recipient name | AnimalMovements - Owner Info |
| new_owner_farm | TEXT | Destination farm | AnimalMovements - Owner Info |
| new_owner_contact | TEXT | Phone number | AnimalMovements - Owner Info |
| new_owner_email | TEXT | Email address | AnimalMovements - Owner Info |
| new_owner_address | TEXT | Physical address | AnimalMovements - Owner Info |
| sale_price | DECIMAL | Sale amount | AnimalMovements - Financial |
| transport_company | TEXT | Transporter | AnimalMovements - Transport |
| death_cause | TEXT | Cause of death | AnimalMovements - Death Info |

### Feed Management

#### feed_requisitions table
**Purpose**: Program feed requests with approval workflow

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| requisition_number | TEXT | Unique ID | FeedingNutrition - Auto-generated |
| program | program_type | Requesting program | FeedingNutrition - Program |
| purpose | TEXT | Why needed | FeedingNutrition - Purpose |
| justification | TEXT | Detailed reason | FeedingNutrition - Justification |
| status | requisition_status_type | Approval status | FeedingNutrition - Workflow |

#### feed_requisition_items table
**Purpose**: Individual items in requisitions

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| requested_quantity | DECIMAL | Amount requested | FeedingNutrition - Quantity |
| approved_quantity | DECIMAL | Amount approved | FeedingNutrition - Approval |
| fulfilled_quantity | DECIMAL | Amount delivered | FeedingNutrition - Fulfillment |

### Inventory Management

#### medical_inventory table
**Purpose**: Complete medical supplies tracking

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| withdrawal_period | INTEGER | Milk/meat withdrawal | InventoryManagement - Medical |
| dosage_instructions | TEXT | Usage instructions | InventoryManagement - Medical |
| administration_route | TEXT | How to administer | InventoryManagement - Medical |
| active_ingredients | TEXT | Drug composition | InventoryManagement - Medical |
| contraindications | TEXT | When not to use | InventoryManagement - Medical |
| requires_refrigeration | BOOLEAN | Storage requirement | InventoryManagement - Medical |
| veterinary_prescription_required | BOOLEAN | Rx needed | InventoryManagement - Medical |

#### semen_tanks table
**Purpose**: AI tank management

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| liquid_nitrogen_level | DECIMAL | N2 level | InventoryManagement - Semen |
| temperature | DECIMAL | Current temp | InventoryManagement - Semen |
| last_nitrogen_refill_date | DATE | Last refill | InventoryManagement - Semen |
| maintenance_frequency_days | INTEGER | Service interval | InventoryManagement - Semen |

#### semen_straws table
**Purpose**: Individual semen straw tracking

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| genetic_index | JSONB | Performance data | InventoryManagement - Genetics |
| breeding_value | JSONB | EBV values | InventoryManagement - Genetics |
| motility_percentage | DECIMAL | Sperm quality | InventoryManagement - Quality |
| canister_number | TEXT | Storage location | InventoryManagement - Storage |
| goblet_number | TEXT | Storage position | InventoryManagement - Storage |
| quarantine_status | TEXT | Import status | InventoryManagement - Regulatory |

### Milk Production

#### milk_records table
**Purpose**: Daily milk production tracking

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| morning_yield | DECIMAL | AM milking | MilkProduction - AM Yield |
| evening_yield | DECIMAL | PM milking | MilkProduction - PM Yield |
| total_yield | DECIMAL | Daily total | MilkProduction - Calculated |
| days_in_milk | INTEGER | Lactation days | MilkProduction - Auto-calculated |

### Growth Tracking

#### weight_records table
**Purpose**: Growth monitoring and BCS tracking

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| weight | DECIMAL | Body weight | GrowthTracking - Weight |
| measurement_source | measurement_source_type | How measured | GrowthTracking - Source |
| height | DECIMAL | Wither height | GrowthTracking - Height |
| heart_girth | DECIMAL | Chest circumference | GrowthTracking - Girth |
| body_condition_score | DECIMAL | BCS (1-5) | GrowthTracking - BCS |
| stage | TEXT | Growth phase | GrowthTracking - Stage |

### Poultry Management

#### poultry_flocks table
**Purpose**: Flock-level management

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| male_count | INTEGER | Roosters/drakes | Dashboard - Flock Info |
| female_count | INTEGER | Hens/layers | Dashboard - Flock Info |
| mortality_rate | DECIMAL | Death percentage | Dashboard - Performance |
| vaccination_schedule | TEXT | Immunization plan | Dashboard - Health |

#### poultry_egg_production table
**Purpose**: Daily egg production and flock status

**Key Fields**:
| Field | Type | Description | Form Source |
|-------|------|-------------|-------------|
| good_eggs | INTEGER | Grade A eggs | Dashboard - Production |
| small_eggs | INTEGER | Undersized | Dashboard - Grading |
| double_yolk_eggs | INTEGER | Double yolks | Dashboard - Grading |
| soft_shell_eggs | INTEGER | Shell defects | Dashboard - Quality |
| production_rate | DECIMAL | % of flock | Dashboard - Performance |
| hen_day_production | DECIMAL | Per hen average | Dashboard - Performance |
| temperature_min | DECIMAL | Min house temp | Dashboard - Environment |
| humidity | DECIMAL | Relative humidity | Dashboard - Environment |

### Financial Management (NEW)

#### income_records table
**Purpose**: Revenue tracking

**Key Fields**:
| Field | Type | Description |
|-------|------|-------------|
| income_type | TEXT | Milk/Eggs/Sales |
| category | TEXT | Revenue category |
| amount | DECIMAL | Income amount |
| payment_method | TEXT | Cash/Bank/Mobile |

#### expense_records table
**Purpose**: Cost tracking

**Key Fields**:
| Field | Type | Description |
|-------|------|-------------|
| expense_type | TEXT | Feed/Medical/Labor |
| category | TEXT | Expense category |
| amount | DECIMAL | Cost amount |
| payee | TEXT | Who was paid |

## 🔒 Security Configuration

### Row Level Security (RLS)

All tables have RLS enabled with the following policies:

1. **Profile-based access**: Users only see data for their assigned programs/farms
2. **Role-based permissions**: Admins have full access, others have limited access
3. **Action-based controls**: Different permissions for SELECT, INSERT, UPDATE, DELETE

### Example Policies

```sql
-- Animals: Users can only view animals in their programs
CREATE POLICY "Users can view animals in their programs/farms"
    ON public.animals FOR SELECT
    USING (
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
    );

-- Health records: Only authorized personnel can create
CREATE POLICY "Authorized users can insert health records"
    ON public.health_records FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() 
            AND role IN ('Admin', 'Veterinarian', 'Technician', 'Farm Manager')
        )
    );
```

### Storage Buckets

Create the following storage buckets in Supabase:

1. **documents** - Animal photos, health certificates, reports
2. **reports** - Generated PDF reports and exports
3. **avatars** - User profile pictures

Bucket policies:
```sql
-- Allow authenticated users to upload documents
CREATE POLICY "Authenticated users can upload documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents');

-- Users can view all documents
CREATE POLICY "Users can view documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'documents');
```

## 🧪 Testing and Validation

### Test Data Insertion

```sql
-- Insert test animal
INSERT INTO public.animals (
    tag_number,
    name,
    species,
    breed,
    sex,
    birth_date,
    farm,
    program,
    status,
    ear_tag_id,
    part_tagged,
    colour_markings,
    registered,
    grade
) VALUES (
    'TEST-001',
    'Test Bella',
    'Cattle',
    'FRSN',
    'Female',
    '2023-01-15',
    'Main',
    'NSS',
    'Lactating',
    'EAR-001',
    'Left Ear',
    'Black and white spotted',
    TRUE,
    'Purebred'
);

-- Verify animal was created
SELECT * FROM public.animals WHERE tag_number = 'TEST-001';

-- Test view
SELECT * FROM v_active_animals WHERE tag_number = 'TEST-001';
```

### Validation Queries

```sql
-- Check all tables have records
SELECT 
    schemaname,
    tablename,
    (SELECT COUNT(*) FROM information_schema.columns 
     WHERE table_name = tablename) as column_count
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Check all triggers are active
SELECT 
    trigger_name,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- Check all RLS policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

## 📈 Performance Optimization

### Recommended Indexes (Already Created)

The schema includes comprehensive indexes on:
- Foreign keys
- Date fields
- Status fields
- Search fields

### Query Optimization Tips

1. **Use Views**: Pre-defined views like `v_active_animals` are optimized
2. **Filter Early**: Always filter by farm/program first
3. **Limit Results**: Use LIMIT for large datasets
4. **Use EXPLAIN**: Analyze query plans for slow queries

### Monitoring Queries

```sql
-- Find slow queries
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    max_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## 🔄 Data Migration

### From Existing System

```sql
-- Example: Import animals from CSV
COPY public.animals (
    tag_number,
    name,
    species,
    breed,
    sex,
    birth_date,
    farm,
    program,
    status
)
FROM '/path/to/animals.csv'
DELIMITER ','
CSV HEADER;
```

### Backup and Restore

```bash
# Backup entire database
pg_dump -h your-project.supabase.co -U postgres -d postgres > backup.sql

# Restore from backup
psql -h your-project.supabase.co -U postgres -d postgres < backup.sql
```

## 📝 Maintenance Tasks

### Regular Maintenance

```sql
-- Vacuum tables (monthly)
VACUUM ANALYZE;

-- Update statistics (weekly)
ANALYZE;

-- Check for expired notifications
DELETE FROM public.notifications 
WHERE expires_at < NOW() 
AND expires_at IS NOT NULL;

-- Archive old audit logs (quarterly)
-- Move logs older than 1 year to archive table
```

### Monitoring Queries

```sql
-- Check RLS is working
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND rowsecurity = FALSE;

-- Should return no rows if all tables have RLS enabled

-- Check trigger status
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgenabled != 'O';

-- Should return only enabled triggers
```

## 🎓 Training and Documentation

### For Developers

1. **Schema Documentation**: All tables, columns, and relationships are documented in-line
2. **Type Safety**: Use TypeScript types generated from schema
3. **API Usage**: Use Supabase client libraries for type-safe queries

### For Users

1. **User Manual**: Create guides based on form-to-table mappings
2. **Training Videos**: Screen recordings of common workflows
3. **FAQ**: Address common questions about data entry

## 🆘 Troubleshooting

### Common Issues

**Issue**: RLS policies blocking access
**Solution**: Check user's programs/farms in profile table

**Issue**: Foreign key constraint violations
**Solution**: Ensure referenced records exist before insert

**Issue**: Trigger errors
**Solution**: Check trigger function logic and referenced columns

**Issue**: Slow queries
**Solution**: Add indexes, use views, optimize query structure

### Support Resources

- Supabase Documentation: https://supabase.com/docs
- PostgreSQL Manual: https://www.postgresql.org/docs/
- Project Issue Tracker: [Your GitHub/GitLab repo]

## 📞 Contact

For technical support or questions about this implementation:
- Email: [your-email@kalro.org]
- Slack: #kalro-livestock-system
- Documentation: [Your wiki URL]

---

**Last Updated**: November 9, 2024
**Schema Version**: 2.0.0 (Comprehensive)
**Author**: KALRO Development Team
