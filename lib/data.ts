// Mock data for the livestock management system

export type Farm = 'Main' | 'Top' | 'Lower' | 'Ol Magogo';
export type Program = 'NSS' | 'DCRS' | 'SRRP' | 'SHEEP';
export type Species = 'Cattle' | 'Goat' | 'Sheep' | 'Poultry';
export type Sex = 'Male' | 'Female';
export type Status = 'Calf' | 'Heifer' | 'Cow' | 'Bull' | 'Steer' | 'Pregnant' | 'Lactating' | 'Dry' | 'Kid' | 'Doe' | 'Buck' | 'Lamb' | 'Ewe' | 'Ram' | 'Chick' | 'Pullet' | 'Hen' | 'Rooster';
export type ReproductiveStatus = 'Open' | 'Pregnant' | 'Exposed' | 'Lactating' | 'Dry';
export type BreedingMethod = 'AI' | 'Natural';

// Species-Program Mapping for Validation
export const SPECIES_PROGRAM_MAP: Record<Species, Program[]> = {
  Cattle: ['NSS', 'DCRS'],
  Goat: ['SRRP'],
  Sheep: ['SHEEP'],
  Poultry: ['NSS', 'DCRS', 'SRRP']
};

// Validation function to check if species-program combination is valid
export function isValidSpeciesProgramCombination(species: Species, program: Program): boolean {
  return SPECIES_PROGRAM_MAP[species].includes(program);
}

// Get available programs for a species
export function getAvailableProgramsForSpecies(species: Species): Program[] {
  return SPECIES_PROGRAM_MAP[species];
}

// Get species that belong to a program
export function getSpeciesForProgram(program: Program): Species[] {
  return (Object.keys(SPECIES_PROGRAM_MAP) as Species[]).filter(species =>
    SPECIES_PROGRAM_MAP[species].includes(program)
  );
}

export interface Animal {
  id: string;
  tagNumber: string;
  name?: string;
  species: Species;
  breed: string;
  sex: Sex;
  farm: Farm;
  program: Program;
  status: Status;
  reproductiveStatus?: ReproductiveStatus;
  birthDate: string;
  sireId?: string;
  damId?: string;
  currentWeight?: number;
  registrationDate: string;
  exitDate?: string; // Date when animal left farm or died
  exitReason?: 'Sold' | 'Death' | 'Transfer' | 'Culling';
  isActive?: boolean; // false if animal is dead or exited
  parity?: number; // Number of times the animal has given birth
  currentLactationNumber?: number; // Current/active lactation number
  lactationStartDate?: string; // Date when current lactation started
  dryOffDate?: string; // Date when animal was dried off
  expectedCalvingDate?: string; // Expected date of next calving
}

export interface WeightRecord {
  id: string;
  animalId: string;
  date: string;
  weight: number;
  measurementSource: 'Scale' | 'Tape' | 'Visual Estimate';
  stage: 'Birth' | 'Weaning' | 'Monthly' | 'Service' | 'Pre-Calving' | 'Post-Calving' | 'Pre-Kidding' | 'Post-Kidding' | 'Yearling' | 'Adult' | 'Other';
  height?: number; // Height at withers in cm
  bodyConditionScore?: number; // 1-5 scale
  heartGirth?: number; // In cm
  notes?: string;
  recordedBy: string;
}

export interface MilkRecord {
  id: string;
  animalId: string;
  date: string;
  lactationNumber: number; // Which lactation this record belongs to
  daysInMilk: number; // Days since calving/kidding for this lactation
  morningYield: number;
  eveningYield: number;
  totalYield: number;
  recordedBy: string;
}

export interface Lactation {
  id: string;
  animalId: string;
  lactationNumber: number;
  calvingDate: string; // Date when animal calved/kidded
  dryOffDate?: string; // Date when lactation ended
  totalDays?: number; // Total days in this lactation
  totalMilk?: number; // Total milk produced in this lactation
  peakYield?: number; // Peak daily yield in this lactation
  averageYield?: number; // Average daily yield
  status: 'Active' | 'Completed' | 'Dried Off';
}

export interface BreedingEvent {
  id: string;
  animalId: string;
  date: string;
  method: BreedingMethod;
  sireId?: string;
  sireName?: string;
  technicianName: string;
  notes?: string;
}

export interface PregnancyCheck {
  id: string;
  animalId: string;
  breedingEventId: string;
  checkDate: string;
  result: 'Pregnant' | 'Open' | 'Exposed';
  expectedDueDate?: string;
  veterinarian: string;
  notes?: string;
}

export interface HealthRecord {
  id: string;
  animalId: string;
  date: string;
  type: 'Treatment' | 'Vaccination' | 'Deworming' | 'Checkup';
  condition?: string;
  medication?: string;
  dosage?: string;
  administeredBy: string;
  withdrawalPeriod?: number;
  notes?: string;
}

export interface FeedRecord {
  id: string;
  animalId?: string;
  groupName?: string;
  date: string;
  feedType: string;
  quantity: number;
  unit: string;
  recordedBy: string;
}

export interface FeedRequisition {
  id: string;
  program: Program;
  requestedBy: string;
  requestDate: string;
  status: 'Pending' | 'Approved' | 'Partially Approved' | 'Rejected' | 'Fulfilled';
  items: FeedRequisitionItem[];
  notes?: string;
  reviewedBy?: string;
  reviewDate?: string;
  reviewNotes?: string;
}

export interface FeedRequisitionItem {
  feedType: string;
  requestedQuantity: number;
  approvedQuantity?: number;
  unit: string;
  unitCost: number;
  totalCost: number;
}

export interface FeedAllocation {
  id: string;
  requisitionId: string;
  program: Program;
  feedType: string;
  quantity: number;
  unit: string;
  cost: number;
  allocationDate: string;
  allocatedBy: string;
  notes?: string;
}

export interface ProgramFeedBalance {
  id: string;
  program: Program;
  feedType: string;
  allocatedQuantity: number; // Total allocated
  consumedQuantity: number; // Total consumed
  remainingQuantity: number; // Balance
  unit: string;
  lastUpdated: string;
}

export interface AnimalGroup {
  id: string;
  name: string;
  program: Program;
  farm: Farm;
  category: 'Lactating' | 'Dry' | 'Heifers' | 'Calves' | 'Bulls' | 'Does' | 'Bucks' | 'Kids' | 'Ewes' | 'Rams' | 'Lambs' | 'Layers' | 'Broilers' | 'Chicks';
  animalCount: number;
  description?: string;
}

export interface GroupFeedConsumption {
  id: string;
  program: Program;
  groupId: string;
  groupName: string;
  feedType: string;
  quantity: number;
  unit: string;
  consumptionDate: string;
  recordedBy: string;
  notes?: string;
}

export interface PoultryEggProduction {
  id: string;
  flockId: string;
  flockName: string;
  date: string;
  eggsCollected: number;
  crackedEggs: number;
  dirtyEggs: number;
  totalBirds: number;
  mortalityCount: number;
  feedConsumed: number; // in kg
  waterConsumed?: number; // in liters
  recordedBy: string;
  notes?: string;
}

export interface PoultryFlock {
  id: string;
  name: string;
  type: 'Layers' | 'Broilers' | 'Breeders';
  breed: string;
  batchNumber: string;
  initialCount: number;
  currentCount: number;
  dateAcquired: string;
  houseNumber: string;
  program: Program;
  farm: Farm;
  status: 'Active' | 'Depleted' | 'Sold';
  ageInWeeks?: number;
  expectedLayingDate?: string;
  expectedHarvestDate?: string;
}

export interface FeedInventory {
  id: string;
  feedType: string;
  category: 'Concentrate' | 'Roughage' | 'Supplement' | 'Mineral';
  currentStock: number;
  unit: string;
  unitCost: number;
  reorderLevel: number;
  reorderQuantity: number;
  supplier?: string;
  lastRestockDate?: string;
  expiryDate?: string;
}

// Comprehensive Inventory System
export interface MedicalInventory {
  id: string;
  name: string;
  category: 'Antibiotic' | 'Vaccine' | 'Dewormer' | 'Vitamin' | 'Hormone' | 'Antiseptic' | 'Other';
  currentStock: number;
  unit: 'ml' | 'tablets' | 'vials' | 'bottles' | 'kg' | 'sachets';
  unitCost: number;
  reorderLevel: number;
  batchNumber?: string;
  expiryDate?: string;
  supplier?: string;
  lastRestockDate?: string;
  withdrawalPeriod?: number; // Days for milk/meat withdrawal
  storageConditions?: string;
}

export interface SemenTank {
  id: string;
  tankNumber: string;
  location: Farm;
  capacity: number; // Total straw capacity
  currentStraws: number;
  status: 'Active' | 'Maintenance' | 'Retired';
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

export interface SemenStraw {
  id: string;
  tankId: string;
  bullName: string;
  bullBreed: string;
  registrationNumber: string;
  supplier: string;
  dateReceived: string;
  quantity: number; // Number of straws
  species: Species;
  costPerStraw: number;
  batchNumber?: string;
}

export interface SupplyInventory {
  id: string;
  name: string;
  category: 'Identification' | 'Equipment' | 'Cleaning' | 'Safety' | 'Office' | 'Other';
  currentStock: number;
  unit: string;
  unitCost: number;
  reorderLevel: number;
  supplier?: string;
  lastRestockDate?: string;
}

export interface InventoryTransaction {
  id: string;
  type: 'Purchase' | 'Sale' | 'Usage' | 'Allocation' | 'Adjustment' | 'Wastage';
  category: 'Feed' | 'Medicine' | 'Semen' | 'Supply';
  itemId: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalAmount: number;
  date: string;
  program?: Program;
  reference?: string; // Link to breeding event, health record, etc.
  recordedBy: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  category: 'Feed' | 'Medication' | 'Supplies';
  name: string;
  quantity: number;
  unit: string;
  reorderThreshold: number;
  expiryDate?: string;
  lastUpdated: string;
}

export interface Movement {
  id: string;
  animalId: string;
  date: string;
  fromFarm: Farm;
  toFarm?: Farm;
  type: 'Transfer' | 'Sale' | 'Death' | 'Cull';
  reason?: string;
  recordedBy: string;
  // Fields for external transfers (sales/exits outside KALRO)
  isExternalTransfer?: boolean;
  newOwnerName?: string;
  newOwnerFarm?: string;
  newOwnerContact?: string;
  newOwnerEmail?: string;
  newOwnerAddress?: string;
}

// Mock Animals Data
export const animals: Animal[] = [
  {
    id: '1',
    tagNumber: 'NSS-23-001',
    name: 'Bella',
    species: 'Cattle',
    breed: 'Friesian',
    sex: 'Female',
    farm: 'Main',
    program: 'NSS',
    status: 'Cow',
    reproductiveStatus: 'Dry',
    birthDate: '2021-03-15',
    currentWeight: 520,
    registrationDate: '2023-01-10',
    parity: 3,
    dryOffDate: '2024-09-15',
    expectedCalvingDate: '2024-12-15',
    isActive: true,
  },
  {
    id: '2',
    tagNumber: 'DCRS-23-045',
    name: 'Thunder',
    species: 'Cattle',
    breed: 'Ayrshire',
    sex: 'Male',
    farm: 'Top',
    program: 'DCRS',
    status: 'Bull',
    birthDate: '2020-08-22',
    currentWeight: 680,
    registrationDate: '2023-02-14',
  },
  {
    id: '3',
    tagNumber: 'NSS-24-012',
    name: 'Rosie',
    species: 'Cattle',
    breed: 'Friesian',
    sex: 'Female',
    farm: 'Main',
    program: 'NSS',
    status: 'Cow',
    reproductiveStatus: 'Lactating',
    birthDate: '2022-01-10',
    damId: '1',
    currentWeight: 485,
    registrationDate: '2024-01-15',
    parity: 2,
    currentLactationNumber: 2,
    lactationStartDate: '2024-02-15',
    isActive: true,
  },
  {
    id: '4',
    tagNumber: 'SRRP-23-089',
    species: 'Goat',
    breed: 'Toggenburg',
    sex: 'Female',
    farm: 'Lower',
    program: 'SRRP',
    status: 'Doe',
    reproductiveStatus: 'Pregnant',
    birthDate: '2022-06-18',
    currentWeight: 45,
    registrationDate: '2023-07-01',
  },
  {
    id: '5',
    tagNumber: 'NSS-24-023',
    name: 'Daisy',
    species: 'Cattle',
    breed: 'Guernsey',
    sex: 'Female',
    farm: 'Ol Magogo',
    program: 'NSS',
    status: 'Heifer',
    reproductiveStatus: 'Open',
    birthDate: '2023-04-05',
    currentWeight: 320,
    registrationDate: '2024-04-10',
  },
  {
    id: '6',
    tagNumber: 'DCRS-24-007',
    species: 'Cattle',
    breed: 'Jersey',
    sex: 'Female',
    farm: 'Main',
    program: 'DCRS',
    status: 'Calf',
    birthDate: '2024-08-12',
    damId: '3',
    currentWeight: 85,
    registrationDate: '2024-08-12',
  },
  {
    id: '7',
    tagNumber: 'SRRP-23-102',
    species: 'Goat',
    breed: 'Saanen',
    sex: 'Male',
    farm: 'Lower',
    program: 'SRRP',
    status: 'Buck',
    birthDate: '2021-11-30',
    currentWeight: 62,
    registrationDate: '2023-12-01',
  },
  {
    id: '8',
    tagNumber: 'NSS-23-067',
    name: 'Maple',
    species: 'Cattle',
    breed: 'Friesian',
    sex: 'Female',
    farm: 'Top',
    program: 'NSS',
    status: 'Cow',
    reproductiveStatus: 'Lactating',
    birthDate: '2021-09-20',
    currentWeight: 510,
    registrationDate: '2023-09-25',
  },
];

export const weightRecords: WeightRecord[] = [
  { id: 'w1', animalId: '1', date: '2024-10-01', weight: 515, recordedBy: 'John Kamau' },
  { id: 'w2', animalId: '1', date: '2024-09-01', weight: 510, recordedBy: 'John Kamau' },
  { id: 'w3', animalId: '1', date: '2024-08-01', weight: 505, recordedBy: 'John Kamau' },
  { id: 'w4', animalId: '1', date: '2024-07-01', weight: 500, recordedBy: 'Mary Wanjiru' },
  { id: 'w5', animalId: '3', date: '2024-10-01', weight: 485, recordedBy: 'John Kamau' },
  { id: 'w6', animalId: '3', date: '2024-09-01', weight: 480, recordedBy: 'John Kamau' },
];

export const milkRecords: MilkRecord[] = [
  { id: 'm1', animalId: '3', date: '2024-10-28', lactationNumber: 2, daysInMilk: 256, morningYield: 12.5, eveningYield: 11.0, totalYield: 23.5, recordedBy: 'Jane Muthoni' },
  { id: 'm2', animalId: '3', date: '2024-10-27', lactationNumber: 2, daysInMilk: 255, morningYield: 12.0, eveningYield: 11.5, totalYield: 23.5, recordedBy: 'Jane Muthoni' },
  { id: 'm3', animalId: '3', date: '2024-10-26', lactationNumber: 2, daysInMilk: 254, morningYield: 13.0, eveningYield: 10.5, totalYield: 23.5, recordedBy: 'Jane Muthoni' },
  { id: 'm4', animalId: '8', date: '2024-10-28', lactationNumber: 1, daysInMilk: 120, morningYield: 14.0, eveningYield: 13.0, totalYield: 27.0, recordedBy: 'Jane Muthoni' },
  { id: 'm5', animalId: '8', date: '2024-10-27', lactationNumber: 1, daysInMilk: 119, morningYield: 13.5, eveningYield: 13.5, totalYield: 27.0, recordedBy: 'Jane Muthoni' },
];

export const breedingEvents: BreedingEvent[] = [
  {
    id: 'b1',
    animalId: '1',
    date: '2024-08-15',
    method: 'AI',
    sireName: 'Champion Friesian #4501',
    technicianName: 'Dr. Peter Omondi',
    notes: 'First AI attempt this cycle',
  },
  {
    id: 'b2',
    animalId: '4',
    date: '2024-07-20',
    method: 'Natural',
    sireId: '7',
    technicianName: 'Moses Kipchoge',
    notes: 'Natural breeding observed',
  },
];

export const pregnancyChecks: PregnancyCheck[] = [
  {
    id: 'p1',
    animalId: '1',
    breedingEventId: 'b1',
    checkDate: '2024-09-20',
    result: 'Pregnant',
    expectedDueDate: '2025-05-24',
    veterinarian: 'Dr. Sarah Njeri',
    notes: 'Confirmed via ultrasound',
  },
  {
    id: 'p2',
    animalId: '4',
    breedingEventId: 'b2',
    checkDate: '2024-08-25',
    result: 'Pregnant',
    expectedDueDate: '2024-12-17',
    veterinarian: 'Dr. Sarah Njeri',
  },
];

export const healthRecords: HealthRecord[] = [
  {
    id: 'h1',
    animalId: '1',
    date: '2024-10-15',
    type: 'Vaccination',
    condition: 'FMD Vaccination',
    medication: 'FMD Vaccine',
    dosage: '2ml',
    administeredBy: 'Dr. Sarah Njeri',
  },
  {
    id: 'h2',
    animalId: '3',
    date: '2024-10-10',
    type: 'Treatment',
    condition: 'Mastitis',
    medication: 'Penstrep',
    dosage: '10ml',
    administeredBy: 'Dr. Sarah Njeri',
    withdrawalPeriod: 7,
    notes: 'Milk withdrawal until Oct 17',
  },
  {
    id: 'h3',
    animalId: '6',
    date: '2024-09-01',
    type: 'Deworming',
    medication: 'Ivermectin',
    dosage: '5ml',
    administeredBy: 'Moses Kipchoge',
  },
];

export const feedRecords: FeedRecord[] = [
  {
    id: 'f1',
    groupName: 'Lactating Cows - Main Farm',
    date: '2024-10-28',
    feedType: 'Dairy Meal 16%',
    quantity: 50,
    unit: 'kg',
    recordedBy: 'James Ochieng',
  },
  {
    id: 'f2',
    groupName: 'Heifers - Top Farm',
    date: '2024-10-28',
    feedType: 'Hay',
    quantity: 30,
    unit: 'kg',
    recordedBy: 'James Ochieng',
  },
];

export const feedInventory: FeedInventory[] = [
  {
    id: 'fi1',
    feedType: 'Dairy Meal 16%',
    category: 'Concentrate',
    currentStock: 1200,
    unit: 'kg',
    unitCost: 65,
    reorderLevel: 500,
    reorderQuantity: 2000,
    supplier: 'Unga Feeds Ltd',
    lastRestockDate: '2024-10-15',
  },
  {
    id: 'fi2',
    feedType: 'Dairy Meal 18%',
    category: 'Concentrate',
    currentStock: 450,
    unit: 'kg',
    unitCost: 75,
    reorderLevel: 500,
    reorderQuantity: 2000,
    supplier: 'Unga Feeds Ltd',
    lastRestockDate: '2024-10-10',
  },
  {
    id: 'fi3',
    feedType: 'Hay',
    category: 'Roughage',
    currentStock: 800,
    unit: 'kg',
    unitCost: 15,
    reorderLevel: 300,
    reorderQuantity: 1000,
    supplier: 'Local Farmers',
    lastRestockDate: '2024-10-20',
  },
  {
    id: 'fi4',
    feedType: 'Silage',
    category: 'Roughage',
    currentStock: 1500,
    unit: 'kg',
    unitCost: 10,
    reorderLevel: 500,
    reorderQuantity: 2000,
    lastRestockDate: '2024-10-18',
  },
  {
    id: 'fi5',
    feedType: 'Lucerne',
    category: 'Roughage',
    currentStock: 250,
    unit: 'kg',
    unitCost: 20,
    reorderLevel: 400,
    reorderQuantity: 800,
    supplier: 'Naivasha Greens',
    lastRestockDate: '2024-10-12',
  },
  {
    id: 'fi6',
    feedType: 'Mineral Mix',
    category: 'Mineral',
    currentStock: 150,
    unit: 'kg',
    unitCost: 120,
    reorderLevel: 100,
    reorderQuantity: 200,
    supplier: 'Pembe Feeds',
    lastRestockDate: '2024-10-05',
  },
  {
    id: 'fi7',
    feedType: 'Salt Lick',
    category: 'Mineral',
    currentStock: 80,
    unit: 'kg',
    unitCost: 50,
    reorderLevel: 50,
    reorderQuantity: 100,
    supplier: 'Kensalt',
    lastRestockDate: '2024-09-28',
  },
];

export const feedRequisitions: FeedRequisition[] = [
  {
    id: 'req001',
    program: 'SRRP',
    requestedBy: 'John Kamau',
    requestDate: '2024-10-25',
    status: 'Pending',
    items: [
      {
        feedType: 'Dairy Meal 18%',
        requestedQuantity: 500,
        unit: 'kg',
        unitCost: 75,
        totalCost: 37500,
      },
      {
        feedType: 'Hay',
        requestedQuantity: 200,
        unit: 'kg',
        unitCost: 15,
        totalCost: 3000,
      },
      {
        feedType: 'Mineral Mix',
        requestedQuantity: 50,
        unit: 'kg',
        unitCost: 120,
        totalCost: 6000,
      },
    ],
    notes: 'Monthly feed requirement for SRRP goat herd',
  },
  {
    id: 'req002',
    program: 'NSS',
    requestedBy: 'Mary Wanjiru',
    requestDate: '2024-10-27',
    status: 'Approved',
    items: [
      {
        feedType: 'Dairy Meal 16%',
        requestedQuantity: 1000,
        approvedQuantity: 800,
        unit: 'kg',
        unitCost: 65,
        totalCost: 52000,
      },
      {
        feedType: 'Silage',
        requestedQuantity: 500,
        approvedQuantity: 500,
        unit: 'kg',
        unitCost: 10,
        totalCost: 5000,
      },
    ],
    notes: 'Feed for lactating cattle - Main Farm',
    reviewedBy: 'Dr. James Otieno',
    reviewDate: '2024-10-28',
    reviewNotes: 'Approved with reduced quantity for Dairy Meal due to stock levels',
  },
  {
    id: 'req003',
    program: 'DCRS',
    requestedBy: 'Peter Mwangi',
    requestDate: '2024-10-20',
    status: 'Fulfilled',
    items: [
      {
        feedType: 'Hay',
        requestedQuantity: 300,
        approvedQuantity: 300,
        unit: 'kg',
        unitCost: 15,
        totalCost: 4500,
      },
      {
        feedType: 'Salt Lick',
        requestedQuantity: 20,
        approvedQuantity: 20,
        unit: 'kg',
        unitCost: 50,
        totalCost: 1000,
      },
    ],
    notes: 'Weekly feed for dry cows',
    reviewedBy: 'Dr. James Otieno',
    reviewDate: '2024-10-21',
    reviewNotes: 'Approved as requested',
  },
  {
    id: 'req004',
    program: 'SHEEP',
    requestedBy: 'Grace Mutua',
    requestDate: '2024-10-26',
    status: 'Rejected',
    items: [
      {
        feedType: 'Lucerne',
        requestedQuantity: 400,
        unit: 'kg',
        unitCost: 20,
        totalCost: 8000,
      },
    ],
    notes: 'Additional feed for breeding ewes',
    reviewedBy: 'Dr. James Otieno',
    reviewDate: '2024-10-27',
    reviewNotes: 'Stock unavailable. Please request alternative feed type.',
  },
];

export const feedAllocations: FeedAllocation[] = [
  {
    id: 'alloc001',
    requisitionId: 'req002',
    program: 'NSS',
    feedType: 'Dairy Meal 16%',
    quantity: 800,
    unit: 'kg',
    cost: 52000,
    allocationDate: '2024-10-28',
    allocatedBy: 'Dr. James Otieno',
    notes: 'Allocated from warehouse stock',
  },
  {
    id: 'alloc002',
    requisitionId: 'req002',
    program: 'NSS',
    feedType: 'Silage',
    quantity: 500,
    unit: 'kg',
    cost: 5000,
    allocationDate: '2024-10-28',
    allocatedBy: 'Dr. James Otieno',
  },
  {
    id: 'alloc003',
    requisitionId: 'req003',
    program: 'DCRS',
    feedType: 'Hay',
    quantity: 300,
    unit: 'kg',
    cost: 4500,
    allocationDate: '2024-10-21',
    allocatedBy: 'Dr. James Otieno',
  },
];

export const inventoryItems: InventoryItem[] = [
  {
    id: 'i1',
    category: 'Feed',
    name: 'Dairy Meal 16%',
    quantity: 450,
    unit: 'kg',
    reorderThreshold: 200,
    lastUpdated: '2024-10-28',
  },
  {
    id: 'i2',
    category: 'Feed',
    name: 'Hay',
    quantity: 150,
    unit: 'kg',
    reorderThreshold: 300,
    lastUpdated: '2024-10-28',
  },
  {
    id: 'i3',
    category: 'Medication',
    name: 'Penstrep 20ml',
    quantity: 5,
    unit: 'bottles',
    reorderThreshold: 3,
    expiryDate: '2025-06-30',
    lastUpdated: '2024-10-28',
  },
  {
    id: 'i4',
    category: 'Medication',
    name: 'FMD Vaccine',
    quantity: 2,
    unit: 'vials',
    reorderThreshold: 5,
    expiryDate: '2024-12-15',
    lastUpdated: '2024-10-15',
  },
  {
    id: 'i5',
    category: 'Supplies',
    name: 'Ear Tags',
    quantity: 25,
    unit: 'pieces',
    reorderThreshold: 20,
    lastUpdated: '2024-10-20',
  },
];

export const movements: Movement[] = [
  {
    id: 'mv1',
    animalId: '5',
    date: '2024-09-15',
    fromFarm: 'Main',
    toFarm: 'Ol Magogo',
    type: 'Transfer',
    reason: 'Farm capacity management',
    recordedBy: 'John Kamau',
  },
  {
    id: 'mv2',
    animalId: '8',
    date: '2024-08-01',
    fromFarm: 'Lower',
    toFarm: 'Top',
    type: 'Transfer',
    reason: 'Program reassignment',
    recordedBy: 'Mary Wanjiru',
  },
];

// User interface
export interface User {
  id: string;
  name: string;
  role: 'Admin' | 'Veterinarian' | 'Technician' | 'Farm Manager' | 'Staff';
  email: string;
}

// Semen Inventory interface
export interface SemenInventory {
  id: string;
  bullName: string;
  bullBreed: string;
  registrationNumber: string;
  supplier: string;
  dateReceived: string;
  strawsAvailable: number;
  species: Species;
}

// Mock Users Data
export const users: User[] = [
  {
    id: 'u1',
    name: 'Dr. Sarah Njeri',
    role: 'Veterinarian',
    email: 'sarah.njeri@kalro.org',
  },
  {
    id: 'u2',
    name: 'Dr. Peter Omondi',
    role: 'Veterinarian',
    email: 'peter.omondi@kalro.org',
  },
  {
    id: 'u3',
    name: 'John Kamau',
    role: 'Technician',
    email: 'john.kamau@kalro.org',
  },
  {
    id: 'u4',
    name: 'Moses Kipchoge',
    role: 'Technician',
    email: 'moses.kipchoge@kalro.org',
  },
  {
    id: 'u5',
    name: 'Mary Wanjiru',
    role: 'Farm Manager',
    email: 'mary.wanjiru@kalro.org',
  },
  {
    id: 'u6',
    name: 'James Ochieng',
    role: 'Staff',
    email: 'james.ochieng@kalro.org',
  },
];

// Mock Semen Inventory Data
export const semenInventory: SemenInventory[] = [
  {
    id: 's1',
    bullName: 'Champion Friesian #4501',
    bullBreed: 'Friesian',
    registrationNumber: 'KE-FR-4501',
    supplier: 'Kenya Livestock Genetics',
    dateReceived: '2024-06-15',
    strawsAvailable: 25,
    species: 'Cattle',
  },
  {
    id: 's2',
    bullName: 'Elite Ayrshire #8932',
    bullBreed: 'Ayrshire',
    registrationNumber: 'KE-AY-8932',
    supplier: 'East Africa Genetics',
    dateReceived: '2024-08-20',
    strawsAvailable: 18,
    species: 'Cattle',
  },
  {
    id: 's3',
    bullName: 'Jersey King #2341',
    bullBreed: 'Jersey',
    registrationNumber: 'KE-JE-2341',
    supplier: 'Kenya Livestock Genetics',
    dateReceived: '2024-07-10',
    strawsAvailable: 12,
    species: 'Cattle',
  },
  {
    id: 's4',
    bullName: 'Guernsey Elite #5678',
    bullBreed: 'Guernsey',
    registrationNumber: 'KE-GU-5678',
    supplier: 'Premium Genetics Ltd',
    dateReceived: '2024-09-05',
    strawsAvailable: 20,
    species: 'Cattle',
  },
  {
    id: 's5',
    bullName: 'Saanen Premium #1123',
    bullBreed: 'Saanen',
    registrationNumber: 'KE-SA-1123',
    supplier: 'Goat Genetics Co',
    dateReceived: '2024-05-22',
    strawsAvailable: 15,
    species: 'Goat',
  },
];

// Mock Medical Inventory Data
export const medicalInventory: MedicalInventory[] = [
  {
    id: 'med1',
    name: 'Penstrep 20ml',
    category: 'Antibiotic',
    currentStock: 15,
    unit: 'bottles',
    unitCost: 450,
    reorderLevel: 5,
    batchNumber: 'PS2024-089',
    expiryDate: '2025-06-30',
    supplier: 'VetCare Kenya',
    lastRestockDate: '2024-09-15',
    withdrawalPeriod: 7,
    storageConditions: 'Cool, dry place',
  },
  {
    id: 'med2',
    name: 'FMD Vaccine',
    category: 'Vaccine',
    currentStock: 8,
    unit: 'vials',
    unitCost: 850,
    reorderLevel: 5,
    batchNumber: 'FMD2024-123',
    expiryDate: '2024-12-15',
    supplier: 'Kenya Veterinary Vaccines',
    lastRestockDate: '2024-08-01',
    storageConditions: 'Refrigerate 2-8°C',
  },
  {
    id: 'med3',
    name: 'Ivermectin 50ml',
    category: 'Dewormer',
    currentStock: 12,
    unit: 'bottles',
    unitCost: 680,
    reorderLevel: 6,
    batchNumber: 'IVM2024-456',
    expiryDate: '2025-03-20',
    supplier: 'Norbrook Kenya',
    lastRestockDate: '2024-10-01',
    withdrawalPeriod: 28,
    storageConditions: 'Room temperature',
  },
  {
    id: 'med4',
    name: 'Oxytocin 20ml',
    category: 'Hormone',
    currentStock: 6,
    unit: 'vials',
    unitCost: 320,
    reorderLevel: 4,
    batchNumber: 'OXY2024-789',
    expiryDate: '2025-01-15',
    supplier: 'VetCare Kenya',
    lastRestockDate: '2024-09-20',
    storageConditions: 'Refrigerate 2-8°C',
  },
  {
    id: 'med5',
    name: 'Multivitamin Injectable',
    category: 'Vitamin',
    currentStock: 10,
    unit: 'bottles',
    unitCost: 550,
    reorderLevel: 5,
    expiryDate: '2025-08-30',
    supplier: 'Animal Health Ltd',
    lastRestockDate: '2024-10-10',
    storageConditions: 'Cool, dry place',
  },
  {
    id: 'med6',
    name: 'Tylosin Injectable',
    category: 'Antibiotic',
    currentStock: 4,
    unit: 'bottles',
    unitCost: 920,
    reorderLevel: 3,
    batchNumber: 'TYL2024-234',
    expiryDate: '2025-04-15',
    supplier: 'Norbrook Kenya',
    lastRestockDate: '2024-08-25',
    withdrawalPeriod: 14,
    storageConditions: 'Room temperature',
  },
];

// Mock Semen Tanks Data
export const semenTanks: SemenTank[] = [
  {
    id: 'tank1',
    tankNumber: 'T-001',
    location: 'Main',
    capacity: 500,
    currentStraws: 285,
    status: 'Active',
    lastMaintenanceDate: '2024-09-01',
    nextMaintenanceDate: '2025-03-01',
  },
  {
    id: 'tank2',
    tankNumber: 'T-002',
    location: 'Top',
    capacity: 350,
    currentStraws: 142,
    status: 'Active',
    lastMaintenanceDate: '2024-08-15',
    nextMaintenanceDate: '2025-02-15',
  },
  {
    id: 'tank3',
    tankNumber: 'T-003',
    location: 'Lower',
    capacity: 300,
    currentStraws: 98,
    status: 'Active',
    lastMaintenanceDate: '2024-10-01',
    nextMaintenanceDate: '2025-04-01',
  },
];

// Mock Semen Straws Data
export const semenStraws: SemenStraw[] = [
  {
    id: 'straw1',
    tankId: 'tank1',
    bullName: 'Champion Friesian #4501',
    bullBreed: 'Friesian',
    registrationNumber: 'KE-FR-4501',
    supplier: 'Kenya Livestock Genetics',
    dateReceived: '2024-06-15',
    quantity: 125,
    species: 'Cattle',
    costPerStraw: 450,
    batchNumber: 'FR2024-001',
  },
  {
    id: 'straw2',
    tankId: 'tank1',
    bullName: 'Elite Ayrshire #8932',
    bullBreed: 'Ayrshire',
    registrationNumber: 'KE-AY-8932',
    supplier: 'East Africa Genetics',
    dateReceived: '2024-08-20',
    quantity: 95,
    species: 'Cattle',
    costPerStraw: 500,
    batchNumber: 'AY2024-045',
  },
  {
    id: 'straw3',
    tankId: 'tank1',
    bullName: 'Jersey King #2341',
    bullBreed: 'Jersey',
    registrationNumber: 'KE-JE-2341',
    supplier: 'Kenya Livestock Genetics',
    dateReceived: '2024-07-10',
    quantity: 65,
    species: 'Cattle',
    costPerStraw: 480,
    batchNumber: 'JE2024-012',
  },
  {
    id: 'straw4',
    tankId: 'tank2',
    bullName: 'Guernsey Elite #5678',
    bullBreed: 'Guernsey',
    registrationNumber: 'KE-GU-5678',
    supplier: 'Premium Genetics Ltd',
    dateReceived: '2024-09-05',
    quantity: 85,
    species: 'Cattle',
    costPerStraw: 520,
    batchNumber: 'GU2024-078',
  },
  {
    id: 'straw5',
    tankId: 'tank2',
    bullName: 'Friesian Supreme #7890',
    bullBreed: 'Friesian',
    registrationNumber: 'KE-FR-7890',
    supplier: 'East Africa Genetics',
    dateReceived: '2024-09-20',
    quantity: 57,
    species: 'Cattle',
    costPerStraw: 470,
    batchNumber: 'FR2024-089',
  },
  {
    id: 'straw6',
    tankId: 'tank3',
    bullName: 'Saanen Premium #1123',
    bullBreed: 'Saanen',
    registrationNumber: 'KE-SA-1123',
    supplier: 'Goat Genetics Co',
    dateReceived: '2024-05-22',
    quantity: 68,
    species: 'Goat',
    costPerStraw: 350,
    batchNumber: 'SA2024-034',
  },
  {
    id: 'straw7',
    tankId: 'tank3',
    bullName: 'Toggenburg Elite #4456',
    bullBreed: 'Toggenburg',
    registrationNumber: 'KE-TG-4456',
    supplier: 'Goat Genetics Co',
    dateReceived: '2024-07-18',
    quantity: 30,
    species: 'Goat',
    costPerStraw: 380,
    batchNumber: 'TG2024-067',
  },
];

// Mock Supply Inventory Data
export const supplyInventory: SupplyInventory[] = [
  {
    id: 'sup1',
    name: 'Ear Tags (Cattle)',
    category: 'Identification',
    currentStock: 250,
    unit: 'pieces',
    unitCost: 25,
    reorderLevel: 100,
    supplier: 'Allflex Kenya',
    lastRestockDate: '2024-09-15',
  },
  {
    id: 'sup2',
    name: 'Ear Tags (Small Ruminants)',
    category: 'Identification',
    currentStock: 180,
    unit: 'pieces',
    unitCost: 18,
    reorderLevel: 80,
    supplier: 'Allflex Kenya',
    lastRestockDate: '2024-09-15',
  },
  {
    id: 'sup3',
    name: 'Disposable Gloves',
    category: 'Safety',
    currentStock: 500,
    unit: 'pairs',
    unitCost: 5,
    reorderLevel: 200,
    supplier: 'MedSupply Kenya',
    lastRestockDate: '2024-10-01',
  },
  {
    id: 'sup4',
    name: 'Syringes 10ml',
    category: 'Equipment',
    currentStock: 120,
    unit: 'pieces',
    unitCost: 15,
    reorderLevel: 50,
    supplier: 'VetCare Kenya',
    lastRestockDate: '2024-09-28',
  },
  {
    id: 'sup5',
    name: 'Needles 18G',
    category: 'Equipment',
    currentStock: 200,
    unit: 'pieces',
    unitCost: 8,
    reorderLevel: 80,
    supplier: 'VetCare Kenya',
    lastRestockDate: '2024-09-28',
  },
  {
    id: 'sup6',
    name: 'Disinfectant (5L)',
    category: 'Cleaning',
    currentStock: 15,
    unit: 'bottles',
    unitCost: 850,
    reorderLevel: 8,
    supplier: 'CleanTech Solutions',
    lastRestockDate: '2024-10-05',
  },
  {
    id: 'sup7',
    name: 'Record Books',
    category: 'Office',
    currentStock: 25,
    unit: 'pieces',
    unitCost: 120,
    reorderLevel: 10,
    supplier: 'Office Mart',
    lastRestockDate: '2024-08-20',
  },
];

// Mock Inventory Transactions
export const inventoryTransactions: InventoryTransaction[] = [
  {
    id: 'txn1',
    type: 'Purchase',
    category: 'Medicine',
    itemId: 'med1',
    itemName: 'Penstrep 20ml',
    quantity: 10,
    unit: 'bottles',
    unitCost: 450,
    totalAmount: 4500,
    date: '2024-09-15',
    recordedBy: 'Dr. Sarah Njeri',
    notes: 'Monthly stock replenishment',
  },
  {
    id: 'txn2',
    type: 'Usage',
    category: 'Medicine',
    itemId: 'med1',
    itemName: 'Penstrep 20ml',
    quantity: -1,
    unit: 'bottles',
    unitCost: 450,
    totalAmount: -450,
    date: '2024-10-10',
    reference: 'h2',
    recordedBy: 'Dr. Sarah Njeri',
    notes: 'Treatment for mastitis - NSS-24-012',
  },
  {
    id: 'txn3',
    type: 'Purchase',
    category: 'Feed',
    itemId: 'fi1',
    itemName: 'Dairy Meal 16%',
    quantity: 2000,
    unit: 'kg',
    unitCost: 65,
    totalAmount: 130000,
    date: '2024-10-15',
    recordedBy: 'James Ochieng',
    notes: 'Bulk purchase from Unga Feeds',
  },
  {
    id: 'txn4',
    type: 'Allocation',
    category: 'Feed',
    itemId: 'fi1',
    itemName: 'Dairy Meal 16%',
    quantity: -800,
    unit: 'kg',
    unitCost: 65,
    totalAmount: -52000,
    date: '2024-10-28',
    program: 'NSS',
    reference: 'alloc001',
    recordedBy: 'Dr. James Otieno',
    notes: 'Allocated to NSS program',
  },
  {
    id: 'txn5',
    type: 'Sale',
    category: 'Feed',
    itemId: 'fi3',
    itemName: 'Hay',
    quantity: -100,
    unit: 'kg',
    unitCost: 15,
    totalAmount: 2000,
    date: '2024-10-20',
    recordedBy: 'Mary Wanjiru',
    notes: 'Sold excess hay to neighboring farm',
  },
  {
    id: 'txn6',
    type: 'Usage',
    category: 'Semen',
    itemId: 'straw1',
    itemName: 'Champion Friesian #4501',
    quantity: -1,
    unit: 'straws',
    unitCost: 450,
    totalAmount: -450,
    date: '2024-08-15',
    reference: 'b1',
    recordedBy: 'Dr. Peter Omondi',
    notes: 'AI for NSS-23-001 (Bella)',
  },
];

// Mock Animal Groups
export const animalGroups: AnimalGroup[] = [
  {
    id: 'grp1',
    name: 'Lactating Cows - Main Farm',
    program: 'NSS',
    farm: 'Main',
    category: 'Lactating',
    animalCount: 12,
    description: 'High-producing dairy cows in active lactation',
  },
  {
    id: 'grp2',
    name: 'Dry Cows - Main Farm',
    program: 'NSS',
    farm: 'Main',
    category: 'Dry',
    animalCount: 5,
    description: 'Pregnant cows in dry period',
  },
  {
    id: 'grp3',
    name: 'Heifers - Top Farm',
    program: 'NSS',
    farm: 'Top',
    category: 'Heifers',
    animalCount: 8,
    description: 'Young female cattle not yet calved',
  },
  {
    id: 'grp4',
    name: 'Calves - Main Farm',
    program: 'NSS',
    farm: 'Main',
    category: 'Calves',
    animalCount: 6,
    description: 'Weaned calves under 6 months',
  },
  {
    id: 'grp5',
    name: 'Breeding Bulls',
    program: 'DCRS',
    farm: 'Top',
    category: 'Bulls',
    animalCount: 3,
    description: 'Active breeding bulls',
  },
  {
    id: 'grp6',
    name: 'Dairy Herd - DCRS',
    program: 'DCRS',
    farm: 'Main',
    category: 'Lactating',
    animalCount: 15,
    description: 'DCRS program dairy cows',
  },
  {
    id: 'grp7',
    name: 'Dairy Goats - Does',
    program: 'SRRP',
    farm: 'Lower',
    category: 'Does',
    animalCount: 18,
    description: 'Lactating and dry does',
  },
  {
    id: 'grp8',
    name: 'Goat Kids',
    program: 'SRRP',
    farm: 'Lower',
    category: 'Kids',
    animalCount: 12,
    description: 'Young goats under 6 months',
  },
  {
    id: 'grp9',
    name: 'Breeding Bucks',
    program: 'SRRP',
    farm: 'Lower',
    category: 'Bucks',
    animalCount: 2,
    description: 'Active breeding males',
  },
  {
    id: 'grp10',
    name: 'Breeding Ewes',
    program: 'SHEEP',
    farm: 'Ol Magogo',
    category: 'Ewes',
    animalCount: 25,
    description: 'Mature breeding females',
  },
  {
    id: 'grp11',
    name: 'Lambs',
    program: 'SHEEP',
    farm: 'Ol Magogo',
    category: 'Lambs',
    animalCount: 15,
    description: 'Young sheep under 1 year',
  },
];

// Mock Program Feed Balances
export const programFeedBalances: ProgramFeedBalance[] = [
  {
    id: 'bal1',
    program: 'NSS',
    feedType: 'Dairy Meal 16%',
    allocatedQuantity: 800,
    consumedQuantity: 350,
    remainingQuantity: 450,
    unit: 'kg',
    lastUpdated: '2024-11-08',
  },
  {
    id: 'bal2',
    program: 'NSS',
    feedType: 'Silage',
    allocatedQuantity: 500,
    consumedQuantity: 200,
    remainingQuantity: 300,
    unit: 'kg',
    lastUpdated: '2024-11-08',
  },
  {
    id: 'bal3',
    program: 'NSS',
    feedType: 'Hay',
    allocatedQuantity: 300,
    consumedQuantity: 150,
    remainingQuantity: 150,
    unit: 'kg',
    lastUpdated: '2024-11-07',
  },
  {
    id: 'bal4',
    program: 'DCRS',
    feedType: 'Hay',
    allocatedQuantity: 300,
    consumedQuantity: 300,
    remainingQuantity: 0,
    unit: 'kg',
    lastUpdated: '2024-11-05',
  },
  {
    id: 'bal5',
    program: 'DCRS',
    feedType: 'Salt Lick',
    allocatedQuantity: 20,
    consumedQuantity: 12,
    remainingQuantity: 8,
    unit: 'kg',
    lastUpdated: '2024-11-06',
  },
  {
    id: 'bal6',
    program: 'SRRP',
    feedType: 'Lucerne',
    allocatedQuantity: 200,
    consumedQuantity: 80,
    remainingQuantity: 120,
    unit: 'kg',
    lastUpdated: '2024-11-07',
  },
  {
    id: 'bal7',
    program: 'SRRP',
    feedType: 'Mineral Mix',
    allocatedQuantity: 50,
    consumedQuantity: 25,
    remainingQuantity: 25,
    unit: 'kg',
    lastUpdated: '2024-11-07',
  },
  {
    id: 'bal8',
    program: 'SHEEP',
    feedType: 'Hay',
    allocatedQuantity: 250,
    consumedQuantity: 100,
    remainingQuantity: 150,
    unit: 'kg',
    lastUpdated: '2024-11-06',
  },
];

// Mock Group Feed Consumption
export const groupFeedConsumption: GroupFeedConsumption[] = [
  {
    id: 'cons1',
    program: 'NSS',
    groupId: 'grp1',
    groupName: 'Lactating Cows - Main Farm',
    feedType: 'Dairy Meal 16%',
    quantity: 150,
    unit: 'kg',
    consumptionDate: '2024-11-08',
    recordedBy: 'James Ochieng',
    notes: 'Morning and evening feeding',
  },
  {
    id: 'cons2',
    program: 'NSS',
    groupId: 'grp1',
    groupName: 'Lactating Cows - Main Farm',
    feedType: 'Silage',
    quantity: 100,
    unit: 'kg',
    consumptionDate: '2024-11-08',
    recordedBy: 'James Ochieng',
  },
  {
    id: 'cons3',
    program: 'NSS',
    groupId: 'grp2',
    groupName: 'Dry Cows - Main Farm',
    feedType: 'Hay',
    quantity: 80,
    unit: 'kg',
    consumptionDate: '2024-11-07',
    recordedBy: 'James Ochieng',
  },
  {
    id: 'cons4',
    program: 'NSS',
    groupId: 'grp3',
    groupName: 'Heifers - Top Farm',
    feedType: 'Hay',
    quantity: 50,
    unit: 'kg',
    consumptionDate: '2024-11-07',
    recordedBy: 'Mary Wanjiru',
  },
  {
    id: 'cons5',
    program: 'NSS',
    groupId: 'grp1',
    groupName: 'Lactating Cows - Main Farm',
    feedType: 'Dairy Meal 16%',
    quantity: 140,
    unit: 'kg',
    consumptionDate: '2024-11-07',
    recordedBy: 'James Ochieng',
  },
  {
    id: 'cons6',
    program: 'NSS',
    groupId: 'grp4',
    groupName: 'Calves - Main Farm',
    feedType: 'Dairy Meal 16%',
    quantity: 60,
    unit: 'kg',
    consumptionDate: '2024-11-06',
    recordedBy: 'John Kamau',
  },
  {
    id: 'cons7',
    program: 'DCRS',
    groupId: 'grp6',
    groupName: 'Dairy Herd - DCRS',
    feedType: 'Hay',
    quantity: 200,
    unit: 'kg',
    consumptionDate: '2024-11-05',
    recordedBy: 'Peter Mwangi',
  },
  {
    id: 'cons8',
    program: 'DCRS',
    groupId: 'grp5',
    groupName: 'Breeding Bulls',
    feedType: 'Hay',
    quantity: 100,
    unit: 'kg',
    consumptionDate: '2024-11-04',
    recordedBy: 'Peter Mwangi',
  },
  {
    id: 'cons9',
    program: 'SRRP',
    groupId: 'grp7',
    groupName: 'Dairy Goats - Does',
    feedType: 'Lucerne',
    quantity: 50,
    unit: 'kg',
    consumptionDate: '2024-11-07',
    recordedBy: 'John Kamau',
  },
  {
    id: 'cons10',
    program: 'SRRP',
    groupId: 'grp7',
    groupName: 'Dairy Goats - Does',
    feedType: 'Mineral Mix',
    quantity: 15,
    unit: 'kg',
    consumptionDate: '2024-11-07',
    recordedBy: 'John Kamau',
  },
  {
    id: 'cons11',
    program: 'SRRP',
    groupId: 'grp8',
    groupName: 'Goat Kids',
    feedType: 'Lucerne',
    quantity: 30,
    unit: 'kg',
    consumptionDate: '2024-11-06',
    recordedBy: 'John Kamau',
  },
  {
    id: 'cons12',
    program: 'SHEEP',
    groupId: 'grp10',
    groupName: 'Breeding Ewes',
    feedType: 'Hay',
    quantity: 70,
    unit: 'kg',
    consumptionDate: '2024-11-06',
    recordedBy: 'Grace Mutua',
  },
  {
    id: 'cons13',
    program: 'SHEEP',
    groupId: 'grp11',
    groupName: 'Lambs',
    feedType: 'Hay',
    quantity: 30,
    unit: 'kg',
    consumptionDate: '2024-11-05',
    recordedBy: 'Grace Mutua',
  },
];

// Mock Poultry Flocks
export const poultryFlocks: PoultryFlock[] = [
  {
    id: 'flock1',
    name: 'Layer Batch A',
    type: 'Layers',
    breed: 'Rhode Island Red',
    batchNumber: 'LY-2024-001',
    initialCount: 500,
    currentCount: 485,
    dateAcquired: '2024-03-15',
    houseNumber: 'House 1',
    program: 'NSS',
    farm: 'Main',
    status: 'Active',
    ageInWeeks: 32,
    expectedLayingDate: '2024-05-20',
  },
  {
    id: 'flock2',
    name: 'Layer Batch B',
    type: 'Layers',
    breed: 'Leghorn',
    batchNumber: 'LY-2024-002',
    initialCount: 600,
    currentCount: 580,
    dateAcquired: '2024-05-01',
    houseNumber: 'House 2',
    program: 'NSS',
    farm: 'Main',
    status: 'Active',
    ageInWeeks: 24,
    expectedLayingDate: '2024-07-15',
  },
  {
    id: 'flock3',
    name: 'Broiler Batch C',
    type: 'Broilers',
    breed: 'Cobb 500',
    batchNumber: 'BR-2024-003',
    initialCount: 1000,
    currentCount: 970,
    dateAcquired: '2024-10-01',
    houseNumber: 'House 3',
    program: 'DCRS',
    farm: 'Top',
    status: 'Active',
    ageInWeeks: 5,
    expectedHarvestDate: '2024-11-19',
  },
  {
    id: 'flock4',
    name: 'Layer Batch D',
    type: 'Layers',
    breed: 'Kuroiler',
    batchNumber: 'LY-2024-004',
    initialCount: 300,
    currentCount: 295,
    dateAcquired: '2024-06-10',
    houseNumber: 'House 4',
    program: 'SRRP',
    farm: 'Lower',
    status: 'Active',
    ageInWeeks: 20,
    expectedLayingDate: '2024-08-25',
  },
  {
    id: 'flock5',
    name: 'Broiler Batch D',
    type: 'Broilers',
    breed: 'Ross 308',
    batchNumber: 'BR-2024-005',
    initialCount: 800,
    currentCount: 785,
    dateAcquired: '2024-09-15',
    houseNumber: 'House 5',
    program: 'DCRS',
    farm: 'Top',
    status: 'Active',
    ageInWeeks: 7,
    expectedHarvestDate: '2024-11-05',
  },
];

// Mock Egg Production Records
export const eggProductionRecords: PoultryEggProduction[] = [
  {
    id: 'egg1',
    flockId: 'flock1',
    flockName: 'Layer Batch A',
    date: '2024-11-08',
    eggsCollected: 420,
    crackedEggs: 8,
    dirtyEggs: 12,
    totalBirds: 485,
    mortalityCount: 2,
    feedConsumed: 48.5,
    waterConsumed: 97,
    recordedBy: 'John Kamau',
    notes: 'Good production day',
  },
  {
    id: 'egg2',
    flockId: 'flock1',
    flockName: 'Layer Batch A',
    date: '2024-11-07',
    eggsCollected: 415,
    crackedEggs: 10,
    dirtyEggs: 15,
    totalBirds: 487,
    mortalityCount: 1,
    feedConsumed: 48.7,
    waterConsumed: 98,
    recordedBy: 'John Kamau',
  },
  {
    id: 'egg3',
    flockId: 'flock2',
    flockName: 'Layer Batch B',
    date: '2024-11-08',
    eggsCollected: 495,
    crackedEggs: 5,
    dirtyEggs: 10,
    totalBirds: 580,
    mortalityCount: 1,
    feedConsumed: 58,
    waterConsumed: 116,
    recordedBy: 'Mary Wanjiru',
  },
  {
    id: 'egg4',
    flockId: 'flock2',
    flockName: 'Layer Batch B',
    date: '2024-11-07',
    eggsCollected: 490,
    crackedEggs: 7,
    dirtyEggs: 8,
    totalBirds: 581,
    mortalityCount: 0,
    feedConsumed: 58.1,
    waterConsumed: 115,
    recordedBy: 'Mary Wanjiru',
  },
  {
    id: 'egg5',
    flockId: 'flock4',
    flockName: 'Layer Batch D',
    date: '2024-11-08',
    eggsCollected: 245,
    crackedEggs: 3,
    dirtyEggs: 5,
    totalBirds: 295,
    mortalityCount: 0,
    feedConsumed: 29.5,
    waterConsumed: 59,
    recordedBy: 'Grace Mutua',
  },
  {
    id: 'egg6',
    flockId: 'flock1',
    flockName: 'Layer Batch A',
    date: '2024-11-06',
    eggsCollected: 410,
    crackedEggs: 9,
    dirtyEggs: 11,
    totalBirds: 488,
    mortalityCount: 1,
    feedConsumed: 48.8,
    waterConsumed: 96,
    recordedBy: 'John Kamau',
  },
  {
    id: 'egg7',
    flockId: 'flock2',
    flockName: 'Layer Batch B',
    date: '2024-11-06',
    eggsCollected: 485,
    crackedEggs: 6,
    dirtyEggs: 9,
    totalBirds: 581,
    mortalityCount: 2,
    feedConsumed: 58.1,
    waterConsumed: 117,
    recordedBy: 'Mary Wanjiru',
  },
];
