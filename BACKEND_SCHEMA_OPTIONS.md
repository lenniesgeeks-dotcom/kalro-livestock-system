# Backend Schema Options for KALRO Livestock Management System

This document outlines comprehensive backend database schema options for implementing the KALRO Naivasha Livestock and Herd Management System.

---

## Table of Contents
1. [PostgreSQL/MySQL Schema (Relational)](#1-postgresqlmysql-schema-relational)
2. [MongoDB Schema (NoSQL/Document)](#2-mongodb-schema-nosqldocument)
3. [Supabase Schema (PostgreSQL with RLS)](#3-supabase-schema-postgresql-with-rls)
4. [Directus Schema](#4-directus-schema)
5. [GraphQL Schema Definition](#5-graphql-schema-definition)
6. [Common Considerations](#common-considerations)

---

## 1. PostgreSQL/MySQL Schema (Relational)

### Core Tables

#### 1.1 Users & Authentication
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('Admin', 'Veterinarian', 'Technician', 'Farm Manager', 'Staff')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

#### 1.2 Animals (Core Entity)
```sql
CREATE TABLE animals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tag_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255),
    species VARCHAR(20) NOT NULL CHECK (species IN ('Cattle', 'Goat', 'Sheep', 'Poultry')),
    breed VARCHAR(100) NOT NULL,
    sex VARCHAR(10) NOT NULL CHECK (sex IN ('Male', 'Female')),
    farm VARCHAR(20) NOT NULL CHECK (farm IN ('Main', 'Top', 'Lower', 'Ol Magogo')),
    program VARCHAR(10) NOT NULL CHECK (program IN ('NSS', 'DCRS', 'SRRP', 'SHEEP')),
    status VARCHAR(50) NOT NULL,
    reproductive_status VARCHAR(20) CHECK (reproductive_status IN ('Open', 'Pregnant', 'Exposed', 'Lactating', 'Dry')),
    birth_date DATE NOT NULL,
    sire_id UUID REFERENCES animals(id),
    dam_id UUID REFERENCES animals(id),
    current_weight DECIMAL(10, 2),
    registration_date DATE NOT NULL,
    exit_date DATE,
    exit_reason VARCHAR(50) CHECK (exit_reason IN ('Sold', 'Death', 'Transfer', 'Culling')),
    is_active BOOLEAN DEFAULT TRUE,
    parity INTEGER DEFAULT 0,
    current_lactation_number INTEGER,
    lactation_start_date DATE,
    dry_off_date DATE,
    expected_calving_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_species_program CHECK (
        (species = 'Cattle' AND program IN ('NSS', 'DCRS')) OR
        (species = 'Goat' AND program = 'SRRP') OR
        (species = 'Sheep' AND program = 'SHEEP') OR
        (species = 'Poultry' AND program IN ('NSS', 'DCRS', 'SRRP'))
    )
);

CREATE INDEX idx_animals_tag_number ON animals(tag_number);
CREATE INDEX idx_animals_species ON animals(species);
CREATE INDEX idx_animals_farm ON animals(farm);
CREATE INDEX idx_animals_program ON animals(program);
CREATE INDEX idx_animals_is_active ON animals(is_active);
CREATE INDEX idx_animals_reproductive_status ON animals(reproductive_status);
```

#### 1.3 Weight Records
```sql
CREATE TABLE weight_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    weight DECIMAL(10, 2) NOT NULL,
    measurement_source VARCHAR(50) NOT NULL CHECK (measurement_source IN ('Scale', 'Tape', 'Visual Estimate')),
    stage VARCHAR(50) NOT NULL,
    height DECIMAL(10, 2),
    body_condition_score DECIMAL(2, 1) CHECK (body_condition_score BETWEEN 1 AND 5),
    heart_girth DECIMAL(10, 2),
    notes TEXT,
    recorded_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(animal_id, date)
);

CREATE INDEX idx_weight_records_animal ON weight_records(animal_id);
CREATE INDEX idx_weight_records_date ON weight_records(date);
```

#### 1.4 Milk Production
```sql
CREATE TABLE lactations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    lactation_number INTEGER NOT NULL,
    calving_date DATE NOT NULL,
    dry_off_date DATE,
    total_days INTEGER,
    total_milk DECIMAL(10, 2),
    peak_yield DECIMAL(10, 2),
    average_yield DECIMAL(10, 2),
    status VARCHAR(20) NOT NULL CHECK (status IN ('Active', 'Completed', 'Dried Off')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(animal_id, lactation_number)
);

CREATE TABLE milk_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    lactation_id UUID REFERENCES lactations(id),
    date DATE NOT NULL,
    lactation_number INTEGER NOT NULL,
    days_in_milk INTEGER NOT NULL,
    morning_yield DECIMAL(10, 2) NOT NULL,
    evening_yield DECIMAL(10, 2) NOT NULL,
    total_yield DECIMAL(10, 2) NOT NULL,
    recorded_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(animal_id, date)
);

CREATE INDEX idx_milk_records_animal ON milk_records(animal_id);
CREATE INDEX idx_milk_records_date ON milk_records(date);
CREATE INDEX idx_lactations_animal ON lactations(animal_id);
```

#### 1.5 Breeding Management
```sql
CREATE TABLE breeding_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    method VARCHAR(20) NOT NULL CHECK (method IN ('AI', 'Natural')),
    sire_id UUID REFERENCES animals(id),
    sire_name VARCHAR(255),
    technician_name VARCHAR(255) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pregnancy_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    breeding_event_id UUID REFERENCES breeding_events(id) ON DELETE SET NULL,
    check_date DATE NOT NULL,
    result VARCHAR(20) NOT NULL CHECK (result IN ('Pregnant', 'Open', 'Exposed')),
    expected_due_date DATE,
    veterinarian VARCHAR(255) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_breeding_events_animal ON breeding_events(animal_id);
CREATE INDEX idx_pregnancy_checks_animal ON pregnancy_checks(animal_id);
```

#### 1.6 Health Management
```sql
CREATE TABLE health_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('Treatment', 'Vaccination', 'Deworming', 'Checkup')),
    condition VARCHAR(255),
    medication VARCHAR(255),
    dosage VARCHAR(100),
    administered_by VARCHAR(255) NOT NULL,
    withdrawal_period INTEGER,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_health_records_animal ON health_records(animal_id);
CREATE INDEX idx_health_records_date ON health_records(date);
CREATE INDEX idx_health_records_type ON health_records(type);
```

#### 1.7 Movement & Transfers
```sql
CREATE TABLE movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    from_farm VARCHAR(20) NOT NULL,
    to_farm VARCHAR(20),
    type VARCHAR(20) NOT NULL CHECK (type IN ('Transfer', 'Sale', 'Death', 'Cull')),
    reason TEXT,
    recorded_by VARCHAR(255) NOT NULL,
    -- External transfer fields
    is_external_transfer BOOLEAN DEFAULT FALSE,
    new_owner_name VARCHAR(255),
    new_owner_farm VARCHAR(255),
    new_owner_contact VARCHAR(50),
    new_owner_email VARCHAR(255),
    new_owner_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_movements_animal ON movements(animal_id);
CREATE INDEX idx_movements_date ON movements(date);
CREATE INDEX idx_movements_type ON movements(type);
```

#### 1.8 Feed Management
```sql
CREATE TABLE feed_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feed_type VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Concentrate', 'Roughage', 'Supplement', 'Mineral')),
    current_stock DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL,
    reorder_level DECIMAL(10, 2) NOT NULL,
    reorder_quantity DECIMAL(10, 2) NOT NULL,
    supplier VARCHAR(255),
    last_restock_date DATE,
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE feed_requisitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requisition_number VARCHAR(50) UNIQUE NOT NULL,
    program VARCHAR(10) NOT NULL,
    requested_by VARCHAR(255) NOT NULL,
    request_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('Pending', 'Approved', 'Partially Approved', 'Rejected', 'Fulfilled')),
    notes TEXT,
    reviewed_by VARCHAR(255),
    review_date DATE,
    review_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE feed_requisition_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requisition_id UUID NOT NULL REFERENCES feed_requisitions(id) ON DELETE CASCADE,
    feed_type VARCHAR(255) NOT NULL,
    requested_quantity DECIMAL(10, 2) NOT NULL,
    approved_quantity DECIMAL(10, 2),
    unit VARCHAR(20) NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL,
    total_cost DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE feed_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requisition_id UUID REFERENCES feed_requisitions(id),
    program VARCHAR(10) NOT NULL,
    feed_type VARCHAR(255) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    cost DECIMAL(10, 2) NOT NULL,
    allocation_date DATE NOT NULL,
    allocated_by VARCHAR(255) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE animal_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    program VARCHAR(10) NOT NULL,
    farm VARCHAR(20) NOT NULL,
    category VARCHAR(50) NOT NULL,
    animal_count INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE feed_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID REFERENCES animals(id) ON DELETE SET NULL,
    group_id UUID REFERENCES animal_groups(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    feed_type VARCHAR(255) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    recorded_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT feed_record_target CHECK (
        (animal_id IS NOT NULL AND group_id IS NULL) OR
        (animal_id IS NULL AND group_id IS NOT NULL)
    )
);

CREATE TABLE program_feed_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program VARCHAR(10) NOT NULL,
    feed_type VARCHAR(255) NOT NULL,
    allocated_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0,
    consumed_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0,
    remaining_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0,
    unit VARCHAR(20) NOT NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(program, feed_type)
);

CREATE INDEX idx_feed_requisitions_program ON feed_requisitions(program);
CREATE INDEX idx_feed_allocations_program ON feed_allocations(program);
```

#### 1.9 Poultry Management
```sql
CREATE TABLE poultry_flocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('Layers', 'Broilers', 'Breeders')),
    breed VARCHAR(100) NOT NULL,
    batch_number VARCHAR(50) NOT NULL,
    initial_count INTEGER NOT NULL,
    current_count INTEGER NOT NULL,
    date_acquired DATE NOT NULL,
    house_number VARCHAR(50) NOT NULL,
    program VARCHAR(10) NOT NULL,
    farm VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Active', 'Depleted', 'Sold')),
    age_in_weeks INTEGER,
    expected_laying_date DATE,
    expected_harvest_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE poultry_egg_production (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flock_id UUID NOT NULL REFERENCES poultry_flocks(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    eggs_collected INTEGER NOT NULL,
    cracked_eggs INTEGER DEFAULT 0,
    dirty_eggs INTEGER DEFAULT 0,
    total_birds INTEGER NOT NULL,
    mortality_count INTEGER DEFAULT 0,
    feed_consumed DECIMAL(10, 2),
    water_consumed DECIMAL(10, 2),
    recorded_by VARCHAR(255) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(flock_id, date)
);

CREATE INDEX idx_poultry_flocks_program ON poultry_flocks(program);
CREATE INDEX idx_egg_production_flock ON poultry_egg_production(flock_id);
CREATE INDEX idx_egg_production_date ON poultry_egg_production(date);
```

#### 1.10 Inventory Management
```sql
CREATE TABLE medical_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Antibiotic', 'Vaccine', 'Dewormer', 'Vitamin', 'Hormone', 'Antiseptic', 'Other')),
    current_stock DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL,
    reorder_level DECIMAL(10, 2) NOT NULL,
    batch_number VARCHAR(100),
    expiry_date DATE,
    supplier VARCHAR(255),
    last_restock_date DATE,
    withdrawal_period INTEGER,
    storage_conditions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE semen_tanks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tank_number VARCHAR(50) UNIQUE NOT NULL,
    location VARCHAR(20) NOT NULL,
    capacity INTEGER NOT NULL,
    current_straws INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Active', 'Maintenance', 'Retired')),
    last_maintenance_date DATE,
    next_maintenance_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE semen_straws (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tank_id UUID NOT NULL REFERENCES semen_tanks(id) ON DELETE CASCADE,
    bull_name VARCHAR(255) NOT NULL,
    bull_breed VARCHAR(100) NOT NULL,
    registration_number VARCHAR(100) NOT NULL,
    supplier VARCHAR(255) NOT NULL,
    date_received DATE NOT NULL,
    quantity INTEGER NOT NULL,
    species VARCHAR(20) NOT NULL,
    cost_per_straw DECIMAL(10, 2) NOT NULL,
    batch_number VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE supply_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Identification', 'Equipment', 'Cleaning', 'Safety', 'Office', 'Other')),
    current_stock DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL,
    reorder_level DECIMAL(10, 2) NOT NULL,
    supplier VARCHAR(255),
    last_restock_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inventory_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(50) NOT NULL CHECK (type IN ('Purchase', 'Sale', 'Usage', 'Allocation', 'Adjustment', 'Wastage')),
    category VARCHAR(50) NOT NULL CHECK (category IN ('Feed', 'Medicine', 'Semen', 'Supply')),
    item_id UUID NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    program VARCHAR(10),
    reference VARCHAR(255),
    recorded_by VARCHAR(255) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inventory_transactions_date ON inventory_transactions(date);
CREATE INDEX idx_inventory_transactions_category ON inventory_transactions(category);
CREATE INDEX idx_inventory_transactions_program ON inventory_transactions(program);
```

#### 1.11 Financial Management
```sql
CREATE TABLE financial_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_date DATE NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('Income', 'Expense')),
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    amount DECIMAL(10, 2) NOT NULL,
    program VARCHAR(10),
    farm VARCHAR(20),
    description TEXT,
    reference_number VARCHAR(100),
    payment_method VARCHAR(50),
    recorded_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program VARCHAR(10) NOT NULL,
    fiscal_year INTEGER NOT NULL,
    category VARCHAR(100) NOT NULL,
    allocated_amount DECIMAL(10, 2) NOT NULL,
    spent_amount DECIMAL(10, 2) DEFAULT 0,
    remaining_amount DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(program, fiscal_year, category)
);

CREATE INDEX idx_financial_transactions_date ON financial_transactions(transaction_date);
CREATE INDEX idx_financial_transactions_program ON financial_transactions(program);
CREATE INDEX idx_budgets_program ON budgets(program);
```

#### 1.12 System & Audit
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    old_value JSONB,
    new_value JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('Info', 'Warning', 'Error', 'Success')),
    is_read BOOLEAN DEFAULT FALSE,
    link VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE system_settings (
    key VARCHAR(255) PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
```

---

## 2. MongoDB Schema (NoSQL/Document)

### Collection: users
```javascript
{
  _id: ObjectId,
  email: String, // unique, indexed
  passwordHash: String,
  name: String,
  role: String, // enum: ['Admin', 'Veterinarian', 'Technician', 'Farm Manager', 'Staff']
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date
}
```

### Collection: animals
```javascript
{
  _id: ObjectId,
  tagNumber: String, // unique, indexed
  name: String,
  species: String, // enum: ['Cattle', 'Goat', 'Sheep', 'Poultry']
  breed: String,
  sex: String, // enum: ['Male', 'Female']
  farm: String, // enum: ['Main', 'Top', 'Lower', 'Ol Magogo']
  program: String, // enum: ['NSS', 'DCRS', 'SRRP', 'SHEEP']
  status: String,
  reproductiveStatus: String,
  birthDate: Date,
  sireId: ObjectId, // reference to animals
  damId: ObjectId, // reference to animals
  currentWeight: Number,
  registrationDate: Date,
  exitDate: Date,
  exitReason: String,
  isActive: Boolean,
  parity: Number,
  currentLactationNumber: Number,
  lactationStartDate: Date,
  dryOffDate: Date,
  expectedCalvingDate: Date,
  // Embedded pedigree
  pedigree: {
    sire: {
      tagNumber: String,
      name: String,
      breed: String
    },
    dam: {
      tagNumber: String,
      name: String,
      breed: String
    }
  },
  createdAt: Date,
  updatedAt: Date
}
// Indexes
db.animals.createIndex({ tagNumber: 1 }, { unique: true })
db.animals.createIndex({ species: 1, farm: 1 })
db.animals.createIndex({ program: 1 })
db.animals.createIndex({ isActive: 1 })
```

### Collection: weight_records
```javascript
{
  _id: ObjectId,
  animalId: ObjectId, // indexed
  animalTagNumber: String, // denormalized for quick access
  date: Date, // indexed
  weight: Number,
  measurementSource: String,
  stage: String,
  height: Number,
  bodyConditionScore: Number,
  heartGirth: Number,
  notes: String,
  recordedBy: String,
  createdAt: Date
}
// Indexes
db.weight_records.createIndex({ animalId: 1, date: -1 })
db.weight_records.createIndex({ date: -1 })
```

### Collection: lactations
```javascript
{
  _id: ObjectId,
  animalId: ObjectId,
  lactationNumber: Number,
  calvingDate: Date,
  dryOffDate: Date,
  totalDays: Number,
  totalMilk: Number,
  peakYield: Number,
  averageYield: Number,
  status: String, // enum: ['Active', 'Completed', 'Dried Off']
  // Embedded milk records for active lactation (recent 30 days)
  recentMilkRecords: [
    {
      date: Date,
      daysInMilk: Number,
      morningYield: Number,
      eveningYield: Number,
      totalYield: Number,
      recordedBy: String
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
// Indexes
db.lactations.createIndex({ animalId: 1, lactationNumber: 1 }, { unique: true })
```

### Collection: milk_records
```javascript
{
  _id: ObjectId,
  animalId: ObjectId, // indexed
  lactationId: ObjectId,
  date: Date, // indexed
  lactationNumber: Number,
  daysInMilk: Number,
  morningYield: Number,
  eveningYield: Number,
  totalYield: Number,
  recordedBy: String,
  createdAt: Date
}
// Indexes
db.milk_records.createIndex({ animalId: 1, date: -1 })
db.milk_records.createIndex({ date: -1 })
```

### Collection: breeding_events
```javascript
{
  _id: ObjectId,
  animalId: ObjectId,
  date: Date,
  method: String, // enum: ['AI', 'Natural']
  sireId: ObjectId,
  sireName: String,
  technicianName: String,
  notes: String,
  // Embedded pregnancy checks
  pregnancyChecks: [
    {
      checkDate: Date,
      result: String, // enum: ['Pregnant', 'Open', 'Exposed']
      expectedDueDate: Date,
      veterinarian: String,
      notes: String
    }
  ],
  createdAt: Date
}
// Indexes
db.breeding_events.createIndex({ animalId: 1, date: -1 })
```

### Collection: health_records
```javascript
{
  _id: ObjectId,
  animalId: ObjectId,
  animalTagNumber: String,
  date: Date,
  type: String, // enum: ['Treatment', 'Vaccination', 'Deworming', 'Checkup']
  condition: String,
  medication: String,
  dosage: String,
  administeredBy: String,
  withdrawalPeriod: Number,
  notes: String,
  createdAt: Date
}
// Indexes
db.health_records.createIndex({ animalId: 1, date: -1 })
db.health_records.createIndex({ date: -1, type: 1 })
```

### Collection: movements
```javascript
{
  _id: ObjectId,
  animalId: ObjectId,
  animalTagNumber: String,
  date: Date,
  fromFarm: String,
  toFarm: String,
  type: String, // enum: ['Transfer', 'Sale', 'Death', 'Cull']
  reason: String,
  recordedBy: String,
  isExternalTransfer: Boolean,
  newOwner: {
    name: String,
    farm: String,
    contact: String,
    email: String,
    address: String
  },
  createdAt: Date
}
// Indexes
db.movements.createIndex({ animalId: 1, date: -1 })
db.movements.createIndex({ date: -1 })
```

### Collection: feed_inventory
```javascript
{
  _id: ObjectId,
  feedType: String,
  category: String,
  currentStock: Number,
  unit: String,
  unitCost: Number,
  reorderLevel: Number,
  reorderQuantity: Number,
  supplier: String,
  lastRestockDate: Date,
  expiryDate: Date,
  // Embedded recent transactions
  recentTransactions: [
    {
      date: Date,
      type: String,
      quantity: Number,
      recordedBy: String
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: feed_requisitions
```javascript
{
  _id: ObjectId,
  requisitionNumber: String, // unique
  program: String,
  requestedBy: String,
  requestDate: Date,
  status: String,
  items: [
    {
      feedType: String,
      requestedQuantity: Number,
      approvedQuantity: Number,
      unit: String,
      unitCost: Number,
      totalCost: Number
    }
  ],
  notes: String,
  reviewedBy: String,
  reviewDate: Date,
  reviewNotes: String,
  createdAt: Date,
  updatedAt: Date
}
// Indexes
db.feed_requisitions.createIndex({ program: 1, requestDate: -1 })
db.feed_requisitions.createIndex({ status: 1 })
```

### Collection: poultry_flocks
```javascript
{
  _id: ObjectId,
  name: String,
  type: String, // enum: ['Layers', 'Broilers', 'Breeders']
  breed: String,
  batchNumber: String,
  initialCount: Number,
  currentCount: Number,
  dateAcquired: Date,
  houseNumber: String,
  program: String,
  farm: String,
  status: String,
  ageInWeeks: Number,
  expectedLayingDate: Date,
  expectedHarvestDate: Date,
  // Embedded recent production records
  recentProduction: [
    {
      date: Date,
      eggsCollected: Number,
      crackedEggs: Number,
      dirtyEggs: Number,
      mortalityCount: Number,
      feedConsumed: Number,
      recordedBy: String
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: inventory_transactions
```javascript
{
  _id: ObjectId,
  type: String,
  category: String,
  itemId: ObjectId,
  itemName: String,
  quantity: Number,
  unit: String,
  unitCost: Number,
  totalAmount: Number,
  date: Date,
  program: String,
  reference: String,
  recordedBy: String,
  notes: String,
  createdAt: Date
}
// Indexes
db.inventory_transactions.createIndex({ date: -1 })
db.inventory_transactions.createIndex({ category: 1, date: -1 })
db.inventory_transactions.createIndex({ program: 1 })
```

---

## 3. Supabase Schema (PostgreSQL with RLS)

Supabase uses PostgreSQL with Row Level Security (RLS). Here's the schema with RLS policies:

### Setup
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable Row Level Security
ALTER TABLE animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE milk_records ENABLE ROW LEVEL SECURITY;
-- ... enable for all tables
```

### RLS Policies Examples

```sql
-- Animals: All authenticated users can read
CREATE POLICY "Allow read access to all authenticated users"
ON animals FOR SELECT
TO authenticated
USING (true);

-- Animals: Only farm managers and admins can insert
CREATE POLICY "Allow insert for farm managers and admins"
ON animals FOR INSERT
TO authenticated
WITH CHECK (
  auth.jwt() ->> 'role' IN ('Admin', 'Farm Manager')
);

-- Animals: Farm managers can update animals in their program
CREATE POLICY "Allow update for program managers"
ON animals FOR UPDATE
TO authenticated
USING (
  program IN (
    SELECT program FROM user_programs 
    WHERE user_id = auth.uid()
  )
);

-- Health records: Veterinarians can insert/update
CREATE POLICY "Veterinarians can manage health records"
ON health_records FOR ALL
TO authenticated
USING (
  auth.jwt() ->> 'role' IN ('Veterinarian', 'Admin')
);
```

### Real-time Subscriptions Setup
```sql
-- Enable realtime for specific tables
ALTER PUBLICATION supabase_realtime ADD TABLE animals;
ALTER PUBLICATION supabase_realtime ADD TABLE milk_records;
ALTER PUBLICATION supabase_realtime ADD TABLE health_records;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
```

### Functions & Triggers

```sql
-- Auto-update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all relevant tables
CREATE TRIGGER update_animals_updated_at 
BEFORE UPDATE ON animals 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Calculate lactation totals
CREATE OR REPLACE FUNCTION calculate_lactation_totals()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE lactations
    SET 
        total_milk = (
            SELECT SUM(total_yield) 
            FROM milk_records 
            WHERE lactation_id = NEW.lactation_id
        ),
        peak_yield = (
            SELECT MAX(total_yield) 
            FROM milk_records 
            WHERE lactation_id = NEW.lactation_id
        ),
        average_yield = (
            SELECT AVG(total_yield) 
            FROM milk_records 
            WHERE lactation_id = NEW.lactation_id
        )
    WHERE id = NEW.lactation_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_lactation_totals
AFTER INSERT OR UPDATE ON milk_records
FOR EACH ROW
EXECUTE FUNCTION calculate_lactation_totals();

-- Update feed inventory on transaction
CREATE OR REPLACE FUNCTION update_feed_inventory()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.category = 'Feed' THEN
        UPDATE feed_inventory
        SET current_stock = current_stock + 
            CASE 
                WHEN NEW.type IN ('Purchase', 'Adjustment') THEN NEW.quantity
                WHEN NEW.type IN ('Usage', 'Sale', 'Wastage') THEN -NEW.quantity
                ELSE 0
            END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.item_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_inventory_on_transaction
AFTER INSERT ON inventory_transactions
FOR EACH ROW
EXECUTE FUNCTION update_feed_inventory();
```

### Views for Common Queries

```sql
-- Active animals by program
CREATE VIEW active_animals_by_program AS
SELECT 
    program,
    species,
    farm,
    COUNT(*) as count
FROM animals
WHERE is_active = TRUE
GROUP BY program, species, farm;

-- Current lactation summary
CREATE VIEW current_lactations AS
SELECT 
    a.tag_number,
    a.name,
    a.farm,
    a.program,
    l.lactation_number,
    l.calving_date,
    CURRENT_DATE - l.calving_date as days_in_milk,
    l.total_milk,
    l.average_yield,
    l.peak_yield
FROM lactations l
JOIN animals a ON a.id = l.animal_id
WHERE l.status = 'Active';

-- Feed inventory status
CREATE VIEW feed_inventory_status AS
SELECT 
    feed_type,
    category,
    current_stock,
    unit,
    reorder_level,
    CASE 
        WHEN current_stock <= reorder_level THEN 'Low Stock'
        WHEN current_stock <= reorder_level * 1.5 THEN 'Medium Stock'
        ELSE 'Good Stock'
    END as stock_status
FROM feed_inventory;

-- Program feed balance
CREATE VIEW program_feed_summary AS
SELECT 
    program,
    SUM(allocated_quantity) as total_allocated,
    SUM(consumed_quantity) as total_consumed,
    SUM(remaining_quantity) as total_remaining
FROM program_feed_balances
GROUP BY program;
```

---

## 4. Directus Schema

Directus uses a collection-based approach. The schema would be defined in JSON format:

### Core Collections Configuration

```json
{
  "collections": [
    {
      "collection": "animals",
      "meta": {
        "icon": "pets",
        "display_template": "{{tag_number}} - {{name}}",
        "note": "Core animal registry"
      },
      "schema": {
        "name": "animals"
      },
      "fields": [
        {
          "field": "id",
          "type": "uuid",
          "meta": {
            "interface": "input",
            "readonly": true,
            "hidden": true
          },
          "schema": {
            "is_primary_key": true
          }
        },
        {
          "field": "tag_number",
          "type": "string",
          "meta": {
            "interface": "input",
            "required": true,
            "options": {
              "placeholder": "e.g., NSS-23-001"
            }
          },
          "schema": {
            "is_unique": true
          }
        },
        {
          "field": "species",
          "type": "string",
          "meta": {
            "interface": "select-dropdown",
            "required": true,
            "options": {
              "choices": [
                { "text": "Cattle", "value": "Cattle" },
                { "text": "Goat", "value": "Goat" },
                { "text": "Sheep", "value": "Sheep" },
                { "text": "Poultry", "value": "Poultry" }
              ]
            }
          }
        },
        {
          "field": "program",
          "type": "string",
          "meta": {
            "interface": "select-dropdown",
            "required": true,
            "options": {
              "choices": [
                { "text": "NSS", "value": "NSS" },
                { "text": "DCRS", "value": "DCRS" },
                { "text": "SRRP", "value": "SRRP" },
                { "text": "SHEEP", "value": "SHEEP" }
              ]
            }
          }
        },
        {
          "field": "sire",
          "type": "uuid",
          "meta": {
            "interface": "select-dropdown-m2o",
            "display": "related-values",
            "options": {
              "template": "{{tag_number}} - {{name}}"
            }
          },
          "schema": {
            "foreign_key_table": "animals",
            "foreign_key_column": "id"
          }
        }
      ]
    },
    {
      "collection": "weight_records",
      "meta": {
        "icon": "monitor_weight"
      },
      "fields": [
        {
          "field": "animal",
          "type": "uuid",
          "meta": {
            "interface": "select-dropdown-m2o",
            "required": true
          },
          "schema": {
            "foreign_key_table": "animals",
            "foreign_key_column": "id"
          }
        }
      ]
    }
  ],
  "relations": [
    {
      "collection": "animals",
      "field": "sire",
      "related_collection": "animals"
    },
    {
      "collection": "weight_records",
      "field": "animal",
      "related_collection": "animals"
    }
  ]
}
```

---

## 5. GraphQL Schema Definition

```graphql
# User & Authentication
type User {
  id: ID!
  email: String!
  name: String!
  role: UserRole!
  isActive: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum UserRole {
  ADMIN
  VETERINARIAN
  TECHNICIAN
  FARM_MANAGER
  STAFF
}

# Animals
type Animal {
  id: ID!
  tagNumber: String!
  name: String
  species: Species!
  breed: String!
  sex: Sex!
  farm: Farm!
  program: Program!
  status: String!
  reproductiveStatus: ReproductiveStatus
  birthDate: Date!
  sire: Animal
  dam: Animal
  offspring: [Animal!]
  currentWeight: Float
  registrationDate: Date!
  exitDate: Date
  exitReason: ExitReason
  isActive: Boolean!
  parity: Int
  currentLactationNumber: Int
  lactationStartDate: Date
  dryOffDate: Date
  expectedCalvingDate: Date
  weightRecords: [WeightRecord!]
  milkRecords: [MilkRecord!]
  lactations: [Lactation!]
  breedingEvents: [BreedingEvent!]
  healthRecords: [HealthRecord!]
  movements: [Movement!]
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum Species {
  CATTLE
  GOAT
  SHEEP
  POULTRY
}

enum Sex {
  MALE
  FEMALE
}

enum Farm {
  MAIN
  TOP
  LOWER
  OL_MAGOGO
}

enum Program {
  NSS
  DCRS
  SRRP
  SHEEP
}

enum ReproductiveStatus {
  OPEN
  PREGNANT
  EXPOSED
  LACTATING
  DRY
}

enum ExitReason {
  SOLD
  DEATH
  TRANSFER
  CULLING
}

# Weight Records
type WeightRecord {
  id: ID!
  animal: Animal!
  date: Date!
  weight: Float!
  measurementSource: MeasurementSource!
  stage: String!
  height: Float
  bodyConditionScore: Float
  heartGirth: Float
  notes: String
  recordedBy: String!
  createdAt: DateTime!
}

enum MeasurementSource {
  SCALE
  TAPE
  VISUAL_ESTIMATE
}

# Milk Production
type Lactation {
  id: ID!
  animal: Animal!
  lactationNumber: Int!
  calvingDate: Date!
  dryOffDate: Date
  totalDays: Int
  totalMilk: Float
  peakYield: Float
  averageYield: Float
  status: LactationStatus!
  milkRecords: [MilkRecord!]
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum LactationStatus {
  ACTIVE
  COMPLETED
  DRIED_OFF
}

type MilkRecord {
  id: ID!
  animal: Animal!
  lactation: Lactation
  date: Date!
  lactationNumber: Int!
  daysInMilk: Int!
  morningYield: Float!
  eveningYield: Float!
  totalYield: Float!
  recordedBy: String!
  createdAt: DateTime!
}

# Breeding
type BreedingEvent {
  id: ID!
  animal: Animal!
  date: Date!
  method: BreedingMethod!
  sire: Animal
  sireName: String
  technicianName: String!
  notes: String
  pregnancyChecks: [PregnancyCheck!]
  createdAt: DateTime!
}

enum BreedingMethod {
  AI
  NATURAL
}

type PregnancyCheck {
  id: ID!
  animal: Animal!
  breedingEvent: BreedingEvent
  checkDate: Date!
  result: PregnancyResult!
  expectedDueDate: Date
  veterinarian: String!
  notes: String
  createdAt: DateTime!
}

enum PregnancyResult {
  PREGNANT
  OPEN
  EXPOSED
}

# Health
type HealthRecord {
  id: ID!
  animal: Animal!
  date: Date!
  type: HealthRecordType!
  condition: String
  medication: String
  dosage: String
  administeredBy: String!
  withdrawalPeriod: Int
  notes: String
  createdAt: DateTime!
}

enum HealthRecordType {
  TREATMENT
  VACCINATION
  DEWORMING
  CHECKUP
}

# Movements
type Movement {
  id: ID!
  animal: Animal!
  date: Date!
  fromFarm: Farm!
  toFarm: Farm
  type: MovementType!
  reason: String
  recordedBy: String!
  isExternalTransfer: Boolean
  newOwner: NewOwner
  createdAt: DateTime!
}

enum MovementType {
  TRANSFER
  SALE
  DEATH
  CULL
}

type NewOwner {
  name: String
  farm: String
  contact: String
  email: String
  address: String
}

# Feed Management
type FeedInventory {
  id: ID!
  feedType: String!
  category: FeedCategory!
  currentStock: Float!
  unit: String!
  unitCost: Float!
  reorderLevel: Float!
  reorderQuantity: Float!
  supplier: String
  lastRestockDate: Date
  expiryDate: Date
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum FeedCategory {
  CONCENTRATE
  ROUGHAGE
  SUPPLEMENT
  MINERAL
}

type FeedRequisition {
  id: ID!
  requisitionNumber: String!
  program: Program!
  requestedBy: String!
  requestDate: Date!
  status: RequisitionStatus!
  items: [FeedRequisitionItem!]!
  notes: String
  reviewedBy: String
  reviewDate: Date
  reviewNotes: String
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum RequisitionStatus {
  PENDING
  APPROVED
  PARTIALLY_APPROVED
  REJECTED
  FULFILLED
}

type FeedRequisitionItem {
  id: ID!
  feedType: String!
  requestedQuantity: Float!
  approvedQuantity: Float
  unit: String!
  unitCost: Float!
  totalCost: Float!
}

# Poultry
type PoultryFlock {
  id: ID!
  name: String!
  type: FlockType!
  breed: String!
  batchNumber: String!
  initialCount: Int!
  currentCount: Int!
  dateAcquired: Date!
  houseNumber: String!
  program: Program!
  farm: Farm!
  status: FlockStatus!
  ageInWeeks: Int
  expectedLayingDate: Date
  expectedHarvestDate: Date
  eggProduction: [PoultryEggProduction!]
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum FlockType {
  LAYERS
  BROILERS
  BREEDERS
}

enum FlockStatus {
  ACTIVE
  DEPLETED
  SOLD
}

type PoultryEggProduction {
  id: ID!
  flock: PoultryFlock!
  date: Date!
  eggsCollected: Int!
  crackedEggs: Int!
  dirtyEggs: Int!
  totalBirds: Int!
  mortalityCount: Int!
  feedConsumed: Float
  waterConsumed: Float
  recordedBy: String!
  notes: String
  createdAt: DateTime!
}

# Queries
type Query {
  # Animals
  animal(id: ID!): Animal
  animals(
    species: Species
    farm: Farm
    program: Program
    isActive: Boolean
    limit: Int
    offset: Int
  ): [Animal!]!
  
  # Weight Records
  weightRecords(animalId: ID!, limit: Int): [WeightRecord!]!
  
  # Milk Production
  milkRecords(
    animalId: ID
    startDate: Date
    endDate: Date
    limit: Int
  ): [MilkRecord!]!
  
  lactations(animalId: ID!): [Lactation!]!
  
  # Feed
  feedInventory(category: FeedCategory): [FeedInventory!]!
  feedRequisitions(
    program: Program
    status: RequisitionStatus
  ): [FeedRequisition!]!
  
  # Poultry
  poultryFlocks(
    program: Program
    farm: Farm
    status: FlockStatus
  ): [PoultryFlock!]!
  
  # Dashboard Stats
  dashboardStats(program: Program, farm: Farm): DashboardStats!
}

type DashboardStats {
  totalAnimals: Int!
  activeLactations: Int!
  pregnantAnimals: Int!
  averageDailyMilk: Float!
  lowStockItems: Int!
}

# Mutations
type Mutation {
  # Animals
  createAnimal(input: CreateAnimalInput!): Animal!
  updateAnimal(id: ID!, input: UpdateAnimalInput!): Animal!
  deleteAnimal(id: ID!): Boolean!
  
  # Weight Records
  addWeightRecord(input: AddWeightRecordInput!): WeightRecord!
  
  # Milk Records
  addMilkRecord(input: AddMilkRecordInput!): MilkRecord!
  
  # Breeding
  createBreedingEvent(input: CreateBreedingEventInput!): BreedingEvent!
  addPregnancyCheck(input: AddPregnancyCheckInput!): PregnancyCheck!
  
  # Health
  addHealthRecord(input: AddHealthRecordInput!): HealthRecord!
  
  # Movements
  recordMovement(input: RecordMovementInput!): Movement!
  
  # Feed
  createFeedRequisition(input: CreateFeedRequisitionInput!): FeedRequisition!
  reviewFeedRequisition(id: ID!, input: ReviewRequisitionInput!): FeedRequisition!
  
  # Poultry
  createPoultryFlock(input: CreatePoultryFlockInput!): PoultryFlock!
  recordEggProduction(input: RecordEggProductionInput!): PoultryEggProduction!
}

# Input Types
input CreateAnimalInput {
  tagNumber: String!
  name: String
  species: Species!
  breed: String!
  sex: Sex!
  farm: Farm!
  program: Program!
  status: String!
  reproductiveStatus: ReproductiveStatus
  birthDate: Date!
  sireId: ID
  damId: ID
  currentWeight: Float
  registrationDate: Date!
}

input UpdateAnimalInput {
  name: String
  farm: Farm
  status: String
  reproductiveStatus: ReproductiveStatus
  currentWeight: Float
  expectedCalvingDate: Date
}

input AddWeightRecordInput {
  animalId: ID!
  date: Date!
  weight: Float!
  measurementSource: MeasurementSource!
  stage: String!
  height: Float
  bodyConditionScore: Float
  heartGirth: Float
  notes: String
  recordedBy: String!
}

input AddMilkRecordInput {
  animalId: ID!
  date: Date!
  lactationNumber: Int!
  daysInMilk: Int!
  morningYield: Float!
  eveningYield: Float!
  recordedBy: String!
}

input CreateBreedingEventInput {
  animalId: ID!
  date: Date!
  method: BreedingMethod!
  sireId: ID
  sireName: String
  technicianName: String!
  notes: String
}

input AddPregnancyCheckInput {
  animalId: ID!
  breedingEventId: ID
  checkDate: Date!
  result: PregnancyResult!
  expectedDueDate: Date
  veterinarian: String!
  notes: String
}

input AddHealthRecordInput {
  animalId: ID!
  date: Date!
  type: HealthRecordType!
  condition: String
  medication: String
  dosage: String
  administeredBy: String!
  withdrawalPeriod: Int
  notes: String
}

input RecordMovementInput {
  animalId: ID!
  date: Date!
  fromFarm: Farm!
  toFarm: Farm
  type: MovementType!
  reason: String
  recordedBy: String!
  isExternalTransfer: Boolean
  newOwnerName: String
  newOwnerContact: String
  newOwnerEmail: String
  newOwnerAddress: String
}

input CreateFeedRequisitionInput {
  program: Program!
  requestedBy: String!
  requestDate: Date!
  items: [FeedRequisitionItemInput!]!
  notes: String
}

input FeedRequisitionItemInput {
  feedType: String!
  requestedQuantity: Float!
  unit: String!
  unitCost: Float!
}

input ReviewRequisitionInput {
  status: RequisitionStatus!
  reviewedBy: String!
  reviewNotes: String
  items: [ReviewRequisitionItemInput!]
}

input ReviewRequisitionItemInput {
  feedType: String!
  approvedQuantity: Float!
}

input CreatePoultryFlockInput {
  name: String!
  type: FlockType!
  breed: String!
  batchNumber: String!
  initialCount: Int!
  dateAcquired: Date!
  houseNumber: String!
  program: Program!
  farm: Farm!
}

input RecordEggProductionInput {
  flockId: ID!
  date: Date!
  eggsCollected: Int!
  crackedEggs: Int!
  dirtyEggs: Int!
  mortalityCount: Int!
  feedConsumed: Float
  waterConsumed: Float
  recordedBy: String!
  notes: String
}

# Subscriptions
type Subscription {
  animalAdded(program: Program): Animal!
  milkRecordAdded(animalId: ID): MilkRecord!
  healthAlertCreated: HealthRecord!
  feedStockLow: FeedInventory!
}

# Custom Scalars
scalar Date
scalar DateTime
```

---

## Common Considerations

### 1. Indexing Strategy
- **Primary Keys**: All `id` fields (UUID or auto-increment)
- **Foreign Keys**: All relationship fields
- **Frequently Queried Fields**: `tag_number`, `species`, `farm`, `program`, `date` fields
- **Composite Indexes**: `(species, farm)`, `(program, is_active)`, `(animal_id, date)`

### 2. Data Validation
- Species-program relationship enforcement
- Date range validations (birth_date < registration_date)
- Quantity validations (stock >= 0)
- Unique constraints (tag_number, requisition_number)

### 3. Audit Trail
- `created_at` and `updated_at` timestamps on all tables
- Separate `audit_logs` table for tracking changes
- User tracking for all data modifications

### 4. Performance Optimization
- Use views for common complex queries
- Implement caching for dashboard stats
- Archive old records (older than 5 years)
- Partition large tables by date/program

### 5. Security
- Row-level security for multi-tenant access
- Role-based permissions
- Encrypted sensitive fields (contacts, emails)
- API rate limiting

### 6. Backup & Recovery
- Daily automated backups
- Point-in-time recovery capability
- Regular backup testing
- Disaster recovery plan

### 7. Migration Strategy
- Version-controlled schema migrations
- Rollback procedures
- Data seeding scripts
- Test data generation

---

## Recommended Stack

### For Small to Medium Scale (Up to 10,000 animals)
- **Backend**: Supabase (PostgreSQL + RLS + Realtime)
- **Advantages**: Built-in auth, realtime, easy setup, good free tier

### For Medium to Large Scale (10,000+ animals)
- **Backend**: PostgreSQL + Hasura/Prisma
- **Advantages**: Full control, scalability, advanced features

### For Rapid Development
- **Backend**: Directus
- **Advantages**: Auto-generated admin panel, API out of the box

### For Complex Business Logic
- **Backend**: Custom Node.js/NestJS + PostgreSQL
- **Advantages**: Full flexibility, custom workflows, complex validations

---

This comprehensive schema structure provides multiple implementation options for the KALRO Livestock Management System, allowing flexibility based on specific requirements, scale, and technical preferences.
