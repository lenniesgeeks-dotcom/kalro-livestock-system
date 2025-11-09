-- =====================================================
-- KALRO Livestock Management System - Quick Reference Queries
-- =====================================================
-- Common queries and operations for daily use
-- =====================================================

-- =====================================================
-- USER MANAGEMENT
-- =====================================================

-- Create new user profile (after auth signup)
INSERT INTO public.profiles (id, email, full_name, role, programs, farms)
VALUES (
    '[user-uuid]',
    'user@kalro.org',
    'Full Name',
    'Staff', -- or 'Admin', 'Veterinarian', 'Technician', 'Farm Manager'
    ARRAY['NSS']::program_type[],
    ARRAY['Main']::farm_type[]
);

-- Promote user to admin
UPDATE public.profiles
SET role = 'Admin',
    programs = ARRAY['NSS', 'DCRS', 'SRRP', 'SHEEP']::program_type[],
    farms = ARRAY['Main', 'Top', 'Lower', 'Ol Magogo']::farm_type[]
WHERE email = 'admin@kalro.org';

-- List all users with their roles
SELECT 
    id,
    email,
    full_name,
    role,
    programs,
    farms,
    is_active,
    created_at
FROM public.profiles
ORDER BY created_at DESC;

-- Deactivate user
UPDATE public.profiles
SET is_active = FALSE
WHERE email = 'user@kalro.org';

-- =====================================================
-- ANIMAL OPERATIONS
-- =====================================================

-- Register new animal
INSERT INTO public.animals (
    tag_number, name, species, breed, sex, farm, program,
    status, reproductive_status, birth_date, current_weight,
    sire_id, dam_id, notes
) VALUES (
    'NSS-24-100', 'New Heifer', 'Cattle', 'Friesian', 'Female',
    'Main', 'NSS', 'Heifer', 'Open', '2023-06-15', 280.5,
    NULL, NULL, 'Imported from Top Farm'
);

-- Search animals by tag number
SELECT * FROM public.animals
WHERE tag_number ILIKE '%NSS-24%'
ORDER BY tag_number;

-- Get active animals by program
SELECT 
    tag_number,
    name,
    species,
    breed,
    farm,
    status,
    reproductive_status,
    current_weight
FROM public.animals
WHERE program = 'NSS'
  AND is_active = TRUE
ORDER BY tag_number;

-- Get animals due for calving (next 30 days)
SELECT 
    tag_number,
    name,
    farm,
    expected_calving_date,
    expected_calving_date - CURRENT_DATE as days_until_calving
FROM public.animals
WHERE expected_calving_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'
  AND is_active = TRUE
ORDER BY expected_calving_date;

-- Get animal with full pedigree
SELECT * FROM animal_pedigree_view
WHERE tag_number = 'NSS-23-001';

-- Update animal location
UPDATE public.animals
SET farm = 'Top',
    updated_at = NOW()
WHERE tag_number = 'NSS-24-100';

-- Mark animal as exited
UPDATE public.animals
SET is_active = FALSE,
    exit_date = CURRENT_DATE,
    exit_reason = 'Sold',
    updated_at = NOW()
WHERE tag_number = 'NSS-24-100';

-- =====================================================
-- WEIGHT TRACKING
-- =====================================================

-- Record animal weight
INSERT INTO public.weight_records (
    animal_id, date, weight, measurement_source, stage,
    body_condition_score, notes, recorded_by
)
SELECT 
    id, CURRENT_DATE, 350.5, 'Scale', 'Monthly',
    3.5, 'Good condition', auth.uid()
FROM public.animals
WHERE tag_number = 'NSS-24-100';

-- Get weight history for animal
SELECT 
    wr.date,
    wr.weight,
    wr.measurement_source,
    wr.stage,
    wr.body_condition_score,
    wr.notes
FROM public.weight_records wr
JOIN public.animals a ON a.id = wr.animal_id
WHERE a.tag_number = 'NSS-24-100'
ORDER BY wr.date DESC;

-- Get weight gain analysis
WITH weight_changes AS (
    SELECT 
        animal_id,
        date,
        weight,
        LAG(weight) OVER (PARTITION BY animal_id ORDER BY date) as previous_weight,
        LAG(date) OVER (PARTITION BY animal_id ORDER BY date) as previous_date
    FROM public.weight_records
)
SELECT 
    a.tag_number,
    wc.date,
    wc.weight,
    wc.weight - wc.previous_weight as weight_gain,
    wc.date - wc.previous_date as days_between,
    ROUND((wc.weight - wc.previous_weight) / (wc.date - wc.previous_date), 2) as avg_daily_gain
FROM weight_changes wc
JOIN public.animals a ON a.id = wc.animal_id
WHERE wc.previous_weight IS NOT NULL
  AND a.tag_number = 'NSS-24-100'
ORDER BY wc.date DESC;

-- =====================================================
-- MILK PRODUCTION
-- =====================================================

-- Record daily milk production
INSERT INTO public.milk_records (
    animal_id, date, lactation_number, days_in_milk,
    morning_yield, evening_yield, total_yield, recorded_by
)
SELECT 
    id, CURRENT_DATE, 2, 150,
    15.5, 14.2, 29.7, auth.uid()
FROM public.animals
WHERE tag_number = 'NSS-23-001';

-- Get today's milk production summary
SELECT 
    a.farm,
    COUNT(*) as animals_milked,
    SUM(mr.morning_yield) as total_morning,
    SUM(mr.evening_yield) as total_evening,
    SUM(mr.total_yield) as total_daily,
    ROUND(AVG(mr.total_yield), 2) as avg_per_animal
FROM public.milk_records mr
JOIN public.animals a ON a.id = mr.animal_id
WHERE mr.date = CURRENT_DATE
GROUP BY a.farm;

-- Get lactation summary for animal
SELECT 
    lactation_number,
    calving_date,
    dry_off_date,
    total_days,
    total_milk,
    peak_yield,
    average_yield,
    status
FROM public.lactations
WHERE animal_id = (SELECT id FROM public.animals WHERE tag_number = 'NSS-23-001')
ORDER BY lactation_number DESC;

-- Get top milk producers (current month)
SELECT 
    a.tag_number,
    a.name,
    a.farm,
    COUNT(*) as days_recorded,
    SUM(mr.total_yield) as total_milk,
    ROUND(AVG(mr.total_yield), 2) as avg_daily
FROM public.milk_records mr
JOIN public.animals a ON a.id = mr.animal_id
WHERE mr.date >= DATE_TRUNC('month', CURRENT_DATE)
GROUP BY a.id, a.tag_number, a.name, a.farm
ORDER BY total_milk DESC
LIMIT 10;

-- =====================================================
-- BREEDING MANAGEMENT
-- =====================================================

-- Record breeding event
INSERT INTO public.breeding_events (
    animal_id, date, method, sire_name, technician_name, notes
)
SELECT 
    id, CURRENT_DATE, 'AI', 'Champion Friesian #4501',
    'Dr. Peter Omondi', 'First AI attempt'
FROM public.animals
WHERE tag_number = 'NSS-24-100';

-- Record pregnancy check
INSERT INTO public.pregnancy_checks (
    animal_id, breeding_event_id, check_date, result,
    expected_due_date, veterinarian, notes
) VALUES (
    (SELECT id FROM public.animals WHERE tag_number = 'NSS-24-100'),
    (SELECT id FROM public.breeding_events WHERE animal_id = 
        (SELECT id FROM public.animals WHERE tag_number = 'NSS-24-100')
     ORDER BY date DESC LIMIT 1),
    CURRENT_DATE,
    'Pregnant',
    CURRENT_DATE + INTERVAL '280 days',
    'Dr. Sarah Njeri',
    'Confirmed via ultrasound'
);

-- Get breeding history for animal
SELECT 
    be.date as breeding_date,
    be.method,
    be.sire_name,
    be.technician_name,
    pc.check_date,
    pc.result,
    pc.expected_due_date,
    pc.veterinarian
FROM public.breeding_events be
LEFT JOIN public.pregnancy_checks pc ON pc.breeding_event_id = be.id
WHERE be.animal_id = (SELECT id FROM public.animals WHERE tag_number = 'NSS-24-100')
ORDER BY be.date DESC;

-- Get animals pending pregnancy check (60+ days since breeding)
SELECT 
    a.tag_number,
    a.name,
    a.farm,
    be.date as breeding_date,
    CURRENT_DATE - be.date as days_since_breeding,
    be.method,
    be.sire_name
FROM public.breeding_events be
JOIN public.animals a ON a.id = be.animal_id
LEFT JOIN public.pregnancy_checks pc ON pc.breeding_event_id = be.id
WHERE pc.id IS NULL
  AND be.date <= CURRENT_DATE - INTERVAL '60 days'
  AND a.is_active = TRUE
ORDER BY be.date;

-- =====================================================
-- HEALTH MANAGEMENT
-- =====================================================

-- Record health treatment
INSERT INTO public.health_records (
    animal_id, date, type, condition, medication, dosage,
    administered_by, withdrawal_period, notes
)
SELECT 
    id, CURRENT_DATE, 'Treatment', 'Mastitis', 'Penstrep',
    '10ml', 'Dr. Sarah Njeri', 7, 'Milk withdrawal until next week'
FROM public.animals
WHERE tag_number = 'NSS-24-100';

-- Record vaccination
INSERT INTO public.health_records (
    animal_id, date, type, condition, medication, dosage,
    administered_by, notes
)
SELECT 
    id, CURRENT_DATE, 'Vaccination', 'FMD Prevention', 'FMD Vaccine',
    '2ml', 'Dr. Sarah Njeri', 'Annual FMD vaccination'
FROM public.animals
WHERE tag_number = 'NSS-24-100';

-- Get health records for animal
SELECT 
    date,
    type,
    condition,
    medication,
    dosage,
    administered_by,
    withdrawal_period,
    notes
FROM public.health_records
WHERE animal_id = (SELECT id FROM public.animals WHERE tag_number = 'NSS-24-100')
ORDER BY date DESC;

-- Get animals with active withdrawal periods
SELECT 
    a.tag_number,
    a.name,
    a.farm,
    hr.date as treatment_date,
    hr.condition,
    hr.medication,
    hr.withdrawal_period,
    hr.date + hr.withdrawal_period as withdrawal_end_date,
    (hr.date + hr.withdrawal_period) - CURRENT_DATE as days_remaining
FROM public.health_records hr
JOIN public.animals a ON a.id = hr.animal_id
WHERE hr.withdrawal_period IS NOT NULL
  AND hr.date + hr.withdrawal_period >= CURRENT_DATE
  AND a.is_active = TRUE
ORDER BY withdrawal_end_date;

-- Get animals due for deworming (90+ days since last)
SELECT 
    a.tag_number,
    a.name,
    a.farm,
    MAX(hr.date) as last_deworming,
    CURRENT_DATE - MAX(hr.date) as days_since_deworming
FROM public.animals a
LEFT JOIN public.health_records hr ON hr.animal_id = a.id AND hr.type = 'Deworming'
WHERE a.is_active = TRUE
GROUP BY a.id, a.tag_number, a.name, a.farm
HAVING MAX(hr.date) IS NULL OR MAX(hr.date) <= CURRENT_DATE - INTERVAL '90 days'
ORDER BY days_since_deworming DESC NULLS FIRST;

-- =====================================================
-- FEED MANAGEMENT
-- =====================================================

-- Create feed requisition
WITH new_req AS (
    INSERT INTO public.feed_requisitions (
        program, requested_by, request_date, status, notes
    ) VALUES (
        'NSS', 'John Kamau', CURRENT_DATE, 'Pending', 'Monthly feed requirement'
    ) RETURNING id
)
INSERT INTO public.feed_requisition_items (
    requisition_id, feed_type, requested_quantity, unit, unit_cost, total_cost
)
SELECT 
    id, 'Dairy Meal 16%', 1000, 'kg', 65, 65000
FROM new_req;

-- Approve feed requisition
UPDATE public.feed_requisitions
SET status = 'Approved',
    reviewed_by = 'Dr. James Otieno',
    review_date = CURRENT_DATE,
    review_notes = 'Approved as requested'
WHERE requisition_number = 'REQ-20241109-0001';

-- Record feed allocation
INSERT INTO public.feed_allocations (
    requisition_id, program, feed_type, quantity, unit, cost,
    allocation_date, allocated_by, notes
) VALUES (
    (SELECT id FROM public.feed_requisitions WHERE requisition_number = 'REQ-20241109-0001'),
    'NSS', 'Dairy Meal 16%', 1000, 'kg', 65000,
    CURRENT_DATE, 'Dr. James Otieno', 'Allocated from warehouse stock'
);

-- Record feed consumption
INSERT INTO public.feed_records (
    group_id, date, feed_type, quantity, unit, recorded_by
) VALUES (
    (SELECT id FROM public.animal_groups WHERE name = 'Lactating Cows - Main Farm' LIMIT 1),
    CURRENT_DATE, 'Dairy Meal 16%', 50, 'kg', 'James Ochieng'
);

-- Check feed inventory status
SELECT * FROM feed_inventory_status
ORDER BY 
    CASE stock_status
        WHEN 'Out of Stock' THEN 1
        WHEN 'Low Stock' THEN 2
        WHEN 'Medium Stock' THEN 3
        ELSE 4
    END;

-- Get program feed balance
SELECT * FROM program_feed_summary
WHERE program = 'NSS';

-- Get pending requisitions
SELECT * FROM pending_requisitions_summary
WHERE status = 'Pending'
ORDER BY days_pending DESC;

-- =====================================================
-- POULTRY MANAGEMENT
-- =====================================================

-- Register new flock
INSERT INTO public.poultry_flocks (
    name, type, breed, batch_number, initial_count, current_count,
    date_acquired, house_number, program, farm, status
) VALUES (
    'Layer Flock B01', 'Layers', 'Kuroiler', 'B01-2024', 500, 500,
    CURRENT_DATE, 'H-001', 'NSS', 'Main', 'Active'
);

-- Record daily egg production
INSERT INTO public.poultry_egg_production (
    flock_id, date, eggs_collected, cracked_eggs, dirty_eggs,
    total_birds, mortality_count, feed_consumed, recorded_by
) VALUES (
    (SELECT id FROM public.poultry_flocks WHERE name = 'Layer Flock B01' LIMIT 1),
    CURRENT_DATE, 420, 15, 8, 500, 2, 45.5, 'Jane Muthoni'
);

-- Get poultry production summary
SELECT * FROM poultry_production_summary
WHERE flock_id = (SELECT id FROM public.poultry_flocks WHERE name = 'Layer Flock B01' LIMIT 1);

-- Get daily egg production report
SELECT 
    pf.name as flock_name,
    pep.date,
    pep.eggs_collected,
    pep.cracked_eggs,
    pep.dirty_eggs,
    pep.eggs_collected - pep.cracked_eggs - pep.dirty_eggs as good_eggs,
    pep.total_birds,
    ROUND((pep.eggs_collected::NUMERIC / pep.total_birds * 100), 2) as laying_percentage,
    pep.mortality_count,
    pep.feed_consumed
FROM public.poultry_egg_production pep
JOIN public.poultry_flocks pf ON pf.id = pep.flock_id
WHERE pep.date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY pep.date DESC, pf.name;

-- =====================================================
-- MOVEMENTS & TRANSFERS
-- =====================================================

-- Record internal transfer
INSERT INTO public.movements (
    animal_id, date, from_farm, to_farm, type, reason, recorded_by
)
SELECT 
    id, CURRENT_DATE, 'Main', 'Top', 'Transfer',
    'Farm capacity management', 'John Kamau'
FROM public.animals
WHERE tag_number = 'NSS-24-100';

-- Record external sale
INSERT INTO public.movements (
    animal_id, date, from_farm, type, reason, recorded_by,
    is_external_transfer, new_owner_name, new_owner_contact,
    new_owner_email, new_owner_address
)
SELECT 
    id, CURRENT_DATE, 'Main', 'Sale',
    'Sold to external buyer', 'John Kamau',
    TRUE, 'Green Valley Farm', '+254 700 000 000',
    'info@greenvalley.com', 'Naivasha, Kenya'
FROM public.animals
WHERE tag_number = 'NSS-24-100';

-- Also update animal status for sale
UPDATE public.animals
SET is_active = FALSE,
    exit_date = CURRENT_DATE,
    exit_reason = 'Sold'
WHERE tag_number = 'NSS-24-100';

-- Get movement history
SELECT 
    m.date,
    a.tag_number,
    a.name,
    m.type,
    m.from_farm,
    m.to_farm,
    m.reason,
    m.new_owner_name,
    m.recorded_by
FROM public.movements m
JOIN public.animals a ON a.id = m.animal_id
WHERE m.date >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY m.date DESC;

-- =====================================================
-- REPORTS & ANALYTICS
-- =====================================================

-- Daily summary report
SELECT 
    CURRENT_DATE as report_date,
    (SELECT COUNT(*) FROM public.animals WHERE is_active = TRUE) as total_active_animals,
    (SELECT COUNT(*) FROM public.animals WHERE is_active = TRUE AND reproductive_status = 'Lactating') as lactating_animals,
    (SELECT COALESCE(SUM(total_yield), 0) FROM public.milk_records WHERE date = CURRENT_DATE) as total_milk_today,
    (SELECT COUNT(*) FROM public.feed_requisitions WHERE status = 'Pending') as pending_requisitions,
    (SELECT COUNT(*) FROM low_stock_alerts) as low_stock_items;

-- Monthly production report
SELECT 
    DATE_TRUNC('month', mr.date) as month,
    COUNT(DISTINCT mr.animal_id) as animals_milked,
    COUNT(*) as milking_days,
    SUM(mr.total_yield) as total_milk,
    ROUND(AVG(mr.total_yield), 2) as avg_daily_per_animal,
    MAX(mr.total_yield) as highest_daily_yield
FROM public.milk_records mr
WHERE mr.date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '6 months'
GROUP BY DATE_TRUNC('month', mr.date)
ORDER BY month DESC;

-- Breeding success rate report
SELECT * FROM breeding_success_rate
ORDER BY program, farm;

-- Program performance summary
SELECT 
    a.program,
    COUNT(*) as total_animals,
    COUNT(*) FILTER (WHERE a.reproductive_status = 'Pregnant') as pregnant_count,
    COUNT(*) FILTER (WHERE a.reproductive_status = 'Lactating') as lactating_count,
    ROUND(AVG(a.current_weight), 2) as avg_weight,
    (SELECT COALESCE(SUM(mr.total_yield), 0)
     FROM public.milk_records mr
     WHERE mr.animal_id = a.id
       AND mr.date >= CURRENT_DATE - INTERVAL '30 days') as milk_last_30_days
FROM public.animals a
WHERE a.is_active = TRUE
GROUP BY a.program
ORDER BY a.program;

-- =====================================================
-- MAINTENANCE & CLEANUP
-- =====================================================

-- Find duplicate animals (by tag number)
SELECT tag_number, COUNT(*)
FROM public.animals
GROUP BY tag_number
HAVING COUNT(*) > 1;

-- Find orphaned records (references to deleted animals)
SELECT 'weight_records' as table_name, COUNT(*) as orphaned_count
FROM public.weight_records wr
WHERE NOT EXISTS (SELECT 1 FROM public.animals WHERE id = wr.animal_id)
UNION ALL
SELECT 'milk_records', COUNT(*)
FROM public.milk_records mr
WHERE NOT EXISTS (SELECT 1 FROM public.animals WHERE id = mr.animal_id);

-- Clean up old notifications (90+ days, read)
DELETE FROM public.notifications
WHERE is_read = TRUE
  AND created_at < CURRENT_DATE - INTERVAL '90 days';

-- Archive old audit logs (1+ year)
-- (In production, consider moving to archive table instead of deleting)
-- DELETE FROM public.audit_logs
-- WHERE created_at < CURRENT_DATE - INTERVAL '1 year';

-- Update statistics
ANALYZE public.animals;
ANALYZE public.milk_records;
ANALYZE public.health_records;

-- Vacuum tables (reclaim storage)
VACUUM ANALYZE public.animals;
VACUUM ANALYZE public.milk_records;

-- =====================================================
-- BACKUP QUERIES
-- =====================================================

-- Export animal data (for backup)
SELECT * FROM public.animals
ORDER BY created_at;

-- Export milk records (last 30 days)
SELECT 
    a.tag_number,
    a.name,
    mr.*
FROM public.milk_records mr
JOIN public.animals a ON a.id = mr.animal_id
WHERE mr.date >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY mr.date DESC;

-- =====================================================
-- NOTIFICATION QUERIES
-- =====================================================

-- Get unread notifications for user
SELECT 
    title,
    message,
    type,
    link,
    created_at
FROM public.notifications
WHERE user_id = auth.uid()
  AND is_read = FALSE
ORDER BY created_at DESC;

-- Mark notification as read
UPDATE public.notifications
SET is_read = TRUE
WHERE id = '[notification-id]'
  AND user_id = auth.uid();

-- Mark all notifications as read
UPDATE public.notifications
SET is_read = TRUE
WHERE user_id = auth.uid()
  AND is_read = FALSE;

-- =====================================================
-- SYSTEM SETTINGS
-- =====================================================

-- Get system setting
SELECT value FROM public.system_settings WHERE key = 'app_name';

-- Update system setting
UPDATE public.system_settings
SET value = '"New Value"',
    updated_at = NOW()
WHERE key = 'app_name';

-- Insert new setting
INSERT INTO public.system_settings (key, value, description)
VALUES ('new_feature', 'true', 'Enable new feature flag');

-- =====================================================
-- END OF QUICK QUERIES
-- =====================================================
