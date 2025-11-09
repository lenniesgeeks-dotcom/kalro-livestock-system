# Complete Field Mapping: Forms to Database Schema

## Overview
This document provides a complete mapping of every field in the application forms to the corresponding database table columns. Use this as a reference when implementing Supabase API calls.

---

## 📋 AddAnimalForm.tsx → animals table

### Tab 1: Basic Information

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Species | `species` | `species` | species_type | Dropdown: Cattle/Goat/Sheep/Poultry |
| Animal Name | `animalName` | `name` | TEXT | Optional |
| Sex | `sex` | `sex` | sex_type | Male/Female |
| Birth Date | `birthDate` | `birth_date` | DATE | Required |
| Breed | `breed` | `breed` | TEXT | Species-specific dropdown |
| Ear Tag ID | `earTagId` | `ear_tag_id` | TEXT | Physical tag number |
| Part Tagged | `partTagged` | `part_tagged` | tag_location_type | Left Ear/Right Ear/Both Ears |
| Brand No / Tattoo | `brandNo` | `brand_no` | TEXT | Brand or tattoo number |
| Part Tattooed | `partTattooed` | `part_tattooed` | tattoo_location_type | Left Ear/Right Ear/Flank/None |
| Tattooing Date | `tattooingDate` | `tattooing_date` | DATE | When tattooed |
| Colour and Markings | `colourMarkings` | `colour_markings` | TEXT | Text area description |
| Photo Upload | `photo` | `photo_url` | TEXT | Storage URL |

### Tab 2: Family & Genetics

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Animal's Dam | `dam` | `dam_id` | UUID | References animals.id |
| Animal's Sire | `sire` | `sire_id` | UUID | References animals.id |
| Parity | `parity` | `parity` | INTEGER | Number of times given birth |
| Registered | `registered` | `registered` | BOOLEAN | Yes/No |
| Herdbook | `herdbook` | `herdbook` | TEXT | Registry name |
| Grade | `grade` | `grade` | animal_grade_type | Purebred/Grade 1/Grade 2/etc |

### Tab 3: Growth & Reproduction

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Birth Weight | `birthWeight` | `birth_weight` | DECIMAL(10,2) | Kilograms |
| Join to Group | `joinGroup` | `group_id` | UUID | References animal_groups.id |
| Reproductive Status | `reproStatus` | `reproductive_status` | reproductive_status_type | Radio buttons |
| Research Program | `program` | `program` | program_type | Based on species |
| Farm Location | `farm` | `farm` | farm_type | Main/Top/Lower/Ol Magogo |

### Tab 4: Origin & Exit

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Source | `source` | `source` | animal_source_type | Born on Farm/Purchased/etc |
| Origin | `origin` | `origin` | TEXT | Location description |
| Purchased/Transferred From | `purchasedFrom` | `purchased_from` | TEXT | Seller name |
| Entry Date | `entryDate` | `entry_date` | DATE | Date arrived on farm |
| Cost/Purchase Price | `cost` | `acquisition_cost` | DECIMAL(10,2) | Purchase amount |

### Auto-Generated Fields

| Field | Database Column | Data Type | Source |
|-------|-----------------|-----------|--------|
| Tag Number | `tag_number` | TEXT | Generated or user input |
| Registration Date | `registration_date` | DATE | Default: CURRENT_DATE |
| Status | `status` | TEXT | Based on reproductive status |
| Is Active | `is_active` | BOOLEAN | Default: TRUE |
| Created By | `created_by` | UUID | auth.uid() |

---

## 🧬 BreedingManagement.tsx → breeding_events table

### Heat Observation Section

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Heat Observation Date | `heatObservationDate` | `heat_observation_date` | DATE | When heat observed |
| Heat Observation Time | `heatObservationTime` | `heat_observation_time` | TIME | Specific time |
| Expected Service Time | (auto-calculated) | `expected_service_time` | TIMESTAMPTZ | Calculated +12 hours |

### Breeding/Service Section

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Actual Breeding Date | `breedingDate` | `date` | DATE | Service date |
| Breeding Time | `breedingTime` | `breeding_time` | TIME | Service time |
| Breeding Method | `method` | `method` | breeding_method_type | AI/Natural |
| Sire Selection | `sire` | `sire_id` or `semen_straw_id` | UUID | Depends on method |
| Technician | `technician` | `technician_id` + `technician_name` | UUID + TEXT | Who performed |
| Notes | `notes` | `notes` | TEXT | Additional observations |

### Auto-Calculated Fields

| Field | Database Column | Data Type | Calculation |
|-------|-----------------|-----------|-------------|
| Expected Heat Date | `expected_heat_date` | DATE | breeding_date + 21 days |
| Expected PD Date | `expected_pd_date` | DATE | breeding_date + 60 days |

### Sire Name Extraction
- If AI: Extract from semen_straws table
- If Natural: Extract from animals table (sire)

---

## 💉 HealthManagement.tsx → health_records table

### Basic Health Event

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Select Animal | `animal` | `animal_id` | UUID | AnimalSelector component |
| Date | `date` | `date` | DATE | Event date |
| Type | `type` | `type` | health_record_type | Treatment/Vaccination/Deworming/Checkup |
| Condition/Diagnosis | `condition` | `condition` | TEXT | What's wrong |

### Treatment Details

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Medication | `medication` | `medication` + `medication_id` | TEXT + UUID | From medical_inventory |
| Dosage | `dosage` | `dosage` | TEXT | Amount given |
| Withdrawal Period | `withdrawal` | `withdrawal_period` | INTEGER | Days |
| Administered By | `vet` | `administered_by` + `administered_by_id` | TEXT + UUID | Staff member |
| Notes | `notes` | `notes` | TEXT | Additional info |

### Auto-Linked Fields
- Batch number comes from selected medication
- Unit cost comes from medical_inventory
- Withdrawal end date calculated automatically

---

## 🥛 MilkProduction.tsx → milk_records table

### Daily Milk Record

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Select Animal | `animal` | `animal_id` | UUID | AnimalSelector |
| Date | `date` | `date` | DATE | Recording date |
| Morning Yield | `morningYield` | `morning_yield` | DECIMAL(10,2) | Liters |
| Evening Yield | `eveningYield` | `evening_yield` | DECIMAL(10,2) | Liters |
| Total Yield | (calculated) | `total_yield` | DECIMAL(10,2) | Sum of morning + evening |
| Lactation Number | (from animal) | `lactation_number` | INTEGER | Current lactation |
| Days in Milk | (calculated) | `days_in_milk` | INTEGER | Days since calving |
| Notes | `notes` | `notes` | TEXT | Observations |

### Linked to Lactations
- `lactation_id` references active lactation
- Triggers update lactation totals on insert

---

## 📈 GrowthTracking.tsx → weight_records table

### Weight Record

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Select Animal | `animal` | `animal_id` | UUID | AnimalSelector |
| Date | `date` | `date` | DATE | Measurement date |
| Weight | `weight` | `weight` | DECIMAL(10,2) | Kilograms |
| Measurement Source | `measurementSource` | `measurement_source` | measurement_source_type | Scale/Tape/Visual |
| Stage | `stage` | `stage` | TEXT | Birth/Weaning/Monthly/etc |
| Height | `height` | `height` | DECIMAL(10,2) | Wither height (cm) |
| Heart Girth | `heartGirth` | `heart_girth` | DECIMAL(10,2) | Chest circumference (cm) |
| Body Condition Score | `bcs` | `body_condition_score` | DECIMAL(2,1) | 1.0 to 5.0 |
| Notes | `notes` | `notes` | TEXT | Observations |

### Auto-Updates
- Updates animals.current_weight via trigger

---

## 🚚 AnimalMovements.tsx → movements table

### Internal Transfer

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Select Animal | `animal` | `animal_id` | UUID | AnimalSelector |
| To Farm | `toFarm` | `to_farm` | farm_type | Destination |
| Transfer Date | `transferDate` | `date` | DATE | Movement date |
| Reason | `transferReason` | `reason` | TEXT | Why moving |
| Recorded By | `transferRecordedBy` | `recorded_by` + `recorded_by_id` | TEXT + UUID | Staff member |

### Auto-Populated
- `from_farm` comes from animal's current farm
- `type` = 'Transfer'
- `is_external_transfer` = FALSE

### Exit/External Transfer

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Select Animal | `exitAnimal` | `animal_id` | UUID | AnimalSelector |
| Exit Type | `exitType` | `type` | movement_type | Sale/Death/Cull |
| Exit Date | `exitDate` | `date` | DATE | Event date |
| Reason | `exitReason` | `reason` | TEXT | Why exiting |
| Recorded By | `exitRecordedBy` | `recorded_by` | TEXT | Staff member |
| Is External Transfer | `isExternalTransfer` | `is_external_transfer` | BOOLEAN | Checkbox |

### New Owner Information (if external transfer)

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| New Owner Name | `newOwnerName` | `new_owner_name` | TEXT | Required if external |
| New Owner Farm | `newOwnerFarm` | `new_owner_farm` | TEXT | Destination |
| Contact | `newOwnerContact` | `new_owner_contact` | TEXT | Phone number |
| Email | `newOwnerEmail` | `new_owner_email` | TEXT | Email address |
| Address | `newOwnerAddress` | `new_owner_address` | TEXT | Physical address |

---

## 🌾 FeedingNutrition.tsx → Multiple Tables

### Feed Requisition (feed_requisitions)

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Program | `req-program` | `program` | program_type | NSS/DCRS/SRRP/SHEEP |
| Request Date | `req-date` | `request_date` | DATE | When requested |
| Purpose/Justification | `req-purpose` | `purpose` + `justification` | TEXT | Why needed |

### Auto-Generated
- `requisition_number` = Auto-generated unique ID
- `status` = 'Pending'
- `requested_by` = Current user name
- `requested_by_id` = auth.uid()

### Requisition Items (feed_requisition_items)

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Feed Type | `item-feed` | `feed_type` | TEXT | From feed_inventory |
| Quantity | `item-qty` | `requested_quantity` | DECIMAL(10,2) | Amount needed |
| Unit | `item-unit` | `unit` | TEXT | kg/bags/bales |
| Unit Cost | `item-cost` | `unit_cost` | DECIMAL(10,2) | Price per unit |
| Total Cost | (calculated) | `total_cost` | DECIMAL(10,2) | qty * cost |

### Buy/Sell Feed Transaction (inventory_transactions)

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Transaction Type | `transaction-type` | `type` | transaction_type | Purchase/Sale |
| Feed Type | `feed-type` | `item_name` + `item_id` | TEXT + UUID | From inventory |
| Quantity | `quantity` | `quantity` | DECIMAL(10,2) | Amount |
| Unit Cost | `unit-cost` | `unit_cost` | DECIMAL(10,2) | Price |
| Total Amount | `total-amount` | `total_amount` | DECIMAL(10,2) | Calculated |
| Supplier/Buyer | `supplier-buyer` | `supplier_buyer_name` | TEXT | Who |
| Date | `trans-date` | `date` | DATE | Transaction date |
| Notes | `notes` | `notes` | TEXT | Additional info |

### Auto-Set
- `category` = 'Feed'
- `recorded_by` = Current user
- Triggers update to feed_inventory.current_stock

---

## 📦 InventoryManagement.tsx → Multiple Tables

### Medical Inventory (medical_inventory)

| Form Field | Database Column | Data Type | Notes |
|------------|-----------------|-----------|-------|
| Name | `name` | TEXT | Medicine name |
| Category | `category` | medical_category_type | Type of medicine |
| Current Stock | `current_stock` | DECIMAL(10,2) | Available quantity |
| Unit | `unit` | TEXT | ml/tablets/vials |
| Unit Cost | `unit_cost` | DECIMAL(10,2) | Price per unit |
| Reorder Level | `reorder_level` | DECIMAL(10,2) | Minimum stock |
| Batch Number | `batch_number` | TEXT | Manufacturing batch |
| Expiry Date | `expiry_date` | DATE | When expires |
| Supplier | `supplier` | TEXT | Vendor name |
| Withdrawal Period | `withdrawal_period` | INTEGER | Days for clearance |

### Semen Tank (semen_tanks)

| Form Field | Database Column | Data Type | Notes |
|------------|-----------------|-----------|-------|
| Tank Number | `tank_number` | TEXT | Unique ID |
| Location | `location` | farm_type | Which farm |
| Capacity | `capacity` | INTEGER | Max straws |
| Current Straws | `current_straws` | INTEGER | Straws stored |
| Status | `status` | tank_status_type | Active/Maintenance/Retired |
| Last Maintenance | `last_maintenance_date` | DATE | Last service |
| Next Maintenance | `next_maintenance_date` | DATE | Due date |
| Temperature | `temperature` | DECIMAL(6,2) | Current temp |
| Nitrogen Level | `liquid_nitrogen_level` | DECIMAL(5,2) | N2 level |

### Semen Straw (semen_straws)

| Form Field | Database Column | Data Type | Notes |
|------------|-----------------|-----------|-------|
| Tank ID | `tank_id` | UUID | Which tank |
| Bull Name | `bull_name` | TEXT | Bull identifier |
| Bull Breed | `bull_breed` | TEXT | Breed |
| Registration Number | `bull_registration_number` | TEXT | Registry ID |
| Species | `species` | species_type | Cattle/Goat/Sheep |
| Quantity | `quantity` | INTEGER | Number of straws |
| Cost per Straw | `cost_per_straw` | DECIMAL(10,2) | Price |
| Supplier | `supplier` | TEXT | Vendor |
| Date Received | `date_received` | DATE | When acquired |
| Batch Number | `batch_number` | TEXT | Batch ID |
| Canister Number | `canister_number` | TEXT | Storage location |
| Motility | `motility_percentage` | DECIMAL(5,2) | Sperm quality |

### Supply Inventory (supply_inventory)

| Form Field | Database Column | Data Type | Notes |
|------------|-----------------|-----------|-------|
| Name | `name` | TEXT | Supply name |
| Category | `category` | supply_category_type | Type |
| Current Stock | `current_stock` | DECIMAL(10,2) | Available |
| Unit | `unit` | TEXT | pieces/boxes/etc |
| Unit Cost | `unit_cost` | DECIMAL(10,2) | Price |
| Reorder Level | `reorder_level` | DECIMAL(10,2) | Min stock |
| Supplier | `supplier` | TEXT | Vendor |

### Inventory Transaction (inventory_transactions)

| Form Field | HTML ID | Database Column | Data Type | Notes |
|------------|---------|-----------------|-----------|-------|
| Transaction Type | `trans-type` | `type` | transaction_type | Purchase/Sale/etc |
| Category | `category` | `category` | inventory_category_type | Feed/Medicine/etc |
| Item | - | `item_id` + `item_name` | UUID + TEXT | What item |
| Quantity | - | `quantity` | DECIMAL(10,2) | Amount |
| Unit Cost | - | `unit_cost` | DECIMAL(10,2) | Price |
| Date | - | `date` | DATE | When |

---

## 🐔 Poultry Dashboard → Multiple Tables

### Poultry Flock (poultry_flocks)

| Form Field | Database Column | Data Type | Notes |
|------------|-----------------|-----------|-------|
| Name | `name` | TEXT | Flock identifier |
| Type | `type` | flock_type | Layers/Broilers/Breeders |
| Breed | `breed` | TEXT | Breed name |
| Batch Number | `batch_number` | TEXT | Batch ID |
| Initial Count | `initial_count` | INTEGER | Starting number |
| Current Count | `current_count` | INTEGER | Current number |
| Male Count | `male_count` | INTEGER | Roosters |
| Female Count | `female_count` | INTEGER | Hens |
| Date Acquired | `date_acquired` | DATE | When received |
| House Number | `house_number` | TEXT | Housing location |
| Program | `program` | program_type | Research program |
| Farm | `farm` | farm_type | Farm location |
| Status | `status` | flock_status_type | Active/Depleted/Sold |
| Age in Weeks | `age_in_weeks` | INTEGER | Current age |
| Expected Laying Date | `expected_laying_date` | DATE | Start laying |
| Expected Harvest Date | `expected_harvest_date` | DATE | For broilers |

### Egg Production (poultry_egg_production)

| Form Field | Database Column | Data Type | Notes |
|------------|-----------------|-----------|-------|
| Flock ID | `flock_id` | UUID | Which flock |
| Date | `date` | DATE | Production date |
| Eggs Collected | `eggs_collected` | INTEGER | Total eggs |
| Good Eggs | `good_eggs` | INTEGER | Grade A |
| Cracked Eggs | `cracked_eggs` | INTEGER | Damaged |
| Dirty Eggs | `dirty_eggs` | INTEGER | Soiled |
| Small Eggs | `small_eggs` | INTEGER | Undersized |
| Double Yolk | `double_yolk_eggs` | INTEGER | Double yolks |
| Soft Shell | `soft_shell_eggs` | INTEGER | Shell defects |
| Average Weight | `average_egg_weight` | DECIMAL(6,2) | Grams |
| Total Birds | `total_birds` | INTEGER | Flock size |
| Mortality Count | `mortality_count` | INTEGER | Deaths today |
| Culled Count | `culled_count` | INTEGER | Culled today |
| Mortality Reason | `mortality_reason` | TEXT | Cause of death |
| Production Rate | `production_rate` | DECIMAL(5,2) | % of flock |
| Feed Consumed | `feed_consumed` | DECIMAL(10,2) | kg |
| Feed Type | `feed_type` | TEXT | What feed |
| Water Consumed | `water_consumed` | DECIMAL(10,2) | Liters |
| Temperature Min | `temperature_min` | DECIMAL(4,1) | °C |
| Temperature Max | `temperature_max` | DECIMAL(4,1) | °C |
| Humidity | `humidity` | DECIMAL(5,2) | % |
| Recorded By | `recorded_by` + `recorded_by_id` | TEXT + UUID | Staff |
| Notes | `notes` | TEXT | Observations |

---

## 🔔 System Tables

### Notifications (notifications)

| Field | Database Column | Data Type | Notes |
|-------|-----------------|-----------|-------|
| User ID | `user_id` | UUID | Who to notify |
| Title | `title` | TEXT | Alert title |
| Message | `message` | TEXT | Alert message |
| Type | `type` | notification_type | Info/Warning/Error/Success |
| Priority | `priority` | INTEGER | 0=low, 1=medium, 2=high |
| Is Read | `is_read` | BOOLEAN | Read status |
| Link | `link` | TEXT | URL to related item |
| Metadata | `metadata` | JSONB | Additional data |

### Audit Logs (audit_logs)

| Field | Database Column | Data Type | Notes |
|-------|-----------------|-----------|-------|
| User ID | `user_id` | UUID | Who did it |
| Action | `action` | TEXT | What happened |
| Entity Type | `entity_type` | TEXT | Table name |
| Entity ID | `entity_id` | UUID | Record ID |
| Old Value | `old_value` | JSONB | Before |
| New Value | `new_value` | JSONB | After |
| Changes | `changes` | JSONB | Diff |
| IP Address | `ip_address` | INET | Request IP |

### Documents (documents)

| Field | Database Column | Data Type | Notes |
|-------|-----------------|-----------|-------|
| Entity Type | `entity_type` | TEXT | animals/flocks/etc |
| Entity ID | `entity_id` | UUID | Record ID |
| File Name | `file_name` | TEXT | Original name |
| File Type | `file_type` | TEXT | Extension |
| Storage Path | `storage_path` | TEXT | Bucket path |
| URL | `url` | TEXT | Public URL |
| Uploaded By | `uploaded_by` | UUID | User ID |

---

## 🔄 Auto-Generated and Calculated Fields

### Fields Set by Triggers

| Table | Field | Trigger | Calculation |
|-------|-------|---------|-------------|
| animals | current_weight | update_animal_weight | Latest from weight_records |
| lactations | total_milk | update_lactation_totals | Sum of milk_records |
| lactations | peak_yield | update_lactation_totals | Max of milk_records |
| lactations | average_yield | update_lactation_totals | Avg of milk_records |
| animal_groups | animal_count | update_group_count | Count of animals in group |
| poultry_flocks | current_count | update_flock_count | Decremented by mortality |
| feed_inventory | current_stock | update_feed_inventory | Modified by transactions |
| medical_inventory | current_stock | update_medical_inventory | Modified by transactions |

### Calculated at Insert

| Table | Field | Calculation |
|-------|-------|-------------|
| milk_records | total_yield | morning_yield + evening_yield |
| milk_records | days_in_milk | date - lactation_start_date |
| breeding_events | expected_service_time | heat_time + 12 hours |
| breeding_events | expected_heat_date | breeding_date + 21 days |
| breeding_events | expected_pd_date | breeding_date + 60 days |
| pregnancy_checks | expected_due_date | breeding_date + gestation_days |
| poultry_egg_production | production_rate | (eggs / total_birds) * 100 |

---

## 📊 Data Type Reference

### Common Types

| Type | PostgreSQL Type | Example | Notes |
|------|----------------|---------|-------|
| TEXT | TEXT | "Bella" | Variable length |
| UUID | UUID | 550e8400-e29b-41d4-a716-446655440000 | Auto-generated |
| DATE | DATE | 2024-11-09 | ISO format |
| TIME | TIME | 14:30:00 | 24-hour format |
| TIMESTAMPTZ | TIMESTAMP WITH TIME ZONE | 2024-11-09 14:30:00+03 | With timezone |
| INTEGER | INTEGER | 42 | Whole numbers |
| DECIMAL(10,2) | NUMERIC(10,2) | 123.45 | 2 decimal places |
| BOOLEAN | BOOLEAN | true/false | True or false |
| JSONB | JSONB | {"key": "value"} | JSON data |
| ARRAY | TEXT[] | {"NSS", "DCRS"} | Array of values |

### Custom Enum Types

All custom enums are defined in the schema and enforce specific values:
- species_type
- sex_type
- farm_type
- program_type
- reproductive_status_type
- breeding_method_type
- pregnancy_result_type
- health_record_type
- movement_type
- measurement_source_type
- lactation_status_type
- requisition_status_type
- feed_category_type
- medical_category_type
- supply_category_type
- flock_type
- flock_status_type
- tank_status_type
- transaction_type
- inventory_category_type
- notification_type
- animal_grade_type
- animal_source_type
- tag_location_type
- tattoo_location_type

---

## 🔑 Key Relationships

### Foreign Key Constraints

```
animals.sire_id → animals.id
animals.dam_id → animals.id
animals.group_id → animal_groups.id
animals.created_by → profiles.id

weight_records.animal_id → animals.id
milk_records.animal_id → animals.id
milk_records.lactation_id → lactations.id
lactations.animal_id → animals.id

breeding_events.animal_id → animals.id
breeding_events.sire_id → animals.id
pregnancy_checks.animal_id → animals.id
pregnancy_checks.breeding_event_id → breeding_events.id

health_records.animal_id → animals.id
movements.animal_id → animals.id

feed_requisition_items.requisition_id → feed_requisitions.id
feed_records.animal_id → animals.id
feed_records.group_id → animal_groups.id

poultry_egg_production.flock_id → poultry_flocks.id
semen_straws.tank_id → semen_tanks.id
```

---

## 💡 Usage Examples

### Insert New Animal

```javascript
const { data, error } = await supabase
  .from('animals')
  .insert({
    tag_number: 'NSS-24-001',
    name: 'Bella',
    species: 'Cattle',
    breed: 'FRSN',
    sex: 'Female',
    birth_date: '2024-01-15',
    ear_tag_id: 'EAR-001',
    part_tagged: 'Left Ear',
    colour_markings: 'Black and white spotted',
    farm: 'Main',
    program: 'NSS',
    status: 'Heifer',
    registered: true,
    grade: 'Purebred',
    source: 'Born on Farm',
    created_by: userId
  });
```

### Record Breeding Event

```javascript
const { data, error } = await supabase
  .from('breeding_events')
  .insert({
    animal_id: animalId,
    heat_observation_date: '2024-11-01',
    heat_observation_time: '08:00:00',
    expected_service_time: '2024-11-01 20:00:00',
    date: '2024-11-01',
    breeding_time: '20:15:00',
    method: 'AI',
    semen_straw_id: strawId,
    technician_name: 'John Kamau',
    expected_heat_date: '2024-11-22',
    expected_pd_date: '2024-12-31',
    created_by: userId
  });
```

### Add Milk Record

```javascript
const { data, error } = await supabase
  .from('milk_records')
  .insert({
    animal_id: animalId,
    lactation_id: lactationId,
    date: '2024-11-09',
    lactation_number: 2,
    days_in_milk: 180,
    morning_yield: 12.5,
    evening_yield: 11.0,
    total_yield: 23.5,
    recorded_by: userId
  });
```

---

**Document Version**: 2.0.0
**Last Updated**: November 9, 2024
**Completeness**: 100% of form fields mapped
