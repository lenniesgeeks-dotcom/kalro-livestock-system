# Program Feed Management - Feature Documentation

## Overview
Each program (NSS, DCRS, SRRP, SHEEP) can now independently manage their allocated feeds and track consumption by animal groups.

## Key Features

### 1. **Program-Level Feed Tracking**
- Each program sees only their allocated feeds
- Real-time balance monitoring (Allocated → Consumed → Remaining)
- Visual progress bars showing usage percentages
- Color-coded alerts (Red: Depleted, Amber: Low, Green: Available)

### 2. **Animal Group Management**
Programs organize animals into logical groups:
- **Cattle Groups**: Lactating Cows, Dry Cows, Heifers, Calves, Bulls
- **Goat Groups**: Does, Kids, Bucks
- **Sheep Groups**: Ewes, Lambs, Rams
- **Poultry Groups**: Layers, Broilers, Chicks

Each group tracks:
- Number of animals
- Farm location
- Category/type
- Total feed consumed
- Feed types used

### 3. **Consumption Recording**
Staff can record feed consumption with:
- **Group Selection**: Choose which animal group consumed feed
- **Feed Type**: Select from allocated feeds (shows remaining balance)
- **Quantity**: Amount consumed
- **Auto-deduction**: Automatically reduces program balance
- **Smart Alerts**: Warns if feed is depleted or low

### 4. **Real-Time Alerts**
- 🔴 **Depleted Feeds**: "Feed X depleted. Submit new requisition."
- 🟡 **Low Feeds**: "Feed Y running low (<20% remaining)"
- ✅ **Stock Status**: Shows available quantity when recording

### 5. **Analytics & Insights**

#### Feed Balances Dashboard
For each allocated feed type:
- Total allocated quantity
- Amount consumed so far
- Remaining balance
- Usage percentage with progress bar
- Status badge (Available/Low/Depleted)

#### Consumption Analytics
- **By Feed Type**: Which feeds are most used
- **By Animal Group**: Which groups consume most
- **Per Animal Average**: kg per animal calculations
- **Trend Analysis**: Consumption patterns over time

#### Program Summary
- Total animal groups
- Total animals in program
- Feed types allocated
- Consumption records count
- Average consumption per animal

### 6. **Data Flow & Integration**

```
Feed Requisition (Feeding & Nutrition Module)
    ↓
Feed Officer Approves
    ↓
Feed Allocated to Program
    ↓
Program Feed Management (Shows Balance)
    ↓
Staff Records Consumption by Group
    ↓
Auto Updates:
    - Program balance reduced
    - Inventory deducted
    - Consumption history logged
```

## Component Structure

### Tabs:
1. **Feed Balances**: View all allocated feeds with remaining quantities
2. **Consumption**: All consumption records with details
3. **Animal Groups**: Manage groups and view their consumption
4. **Analytics**: Charts and insights on usage patterns
5. **History**: Timeline of recent activity

### Features Per Tab:

#### Feed Balances Tab
- Card-based view for each feed type
- Color-coded borders (red/amber/green)
- Three-column metrics: Allocated | Consumed | Remaining
- Progress bar showing usage percentage
- Status badges

#### Consumption Tab
- Detailed table of all consumption records
- Filter by date, group, or feed type
- Shows who recorded each entry
- Optional notes for special cases

#### Animal Groups Tab
- Grid view of all program groups
- Shows animal count per group
- Displays total consumption per group
- Feed types used by each group
- Number of consumption records

#### Analytics Tab
- **Consumption by Feed Type**: Ranked list with percentages
- **Consumption by Animal Group**: Which groups use most feed
- **Program Summary**: Overall statistics cards
- Visual progress indicators

#### History Tab
- Chronological feed consumption timeline
- Quick reference for recent activity
- Shows date, group, feed, quantity, and staff

## Usage Workflow

### Recording Consumption
1. Select your program (NSS, DCRS, SRRP, or SHEEP)
2. Click "Record Consumption"
3. Select consumption date
4. Choose animal group (e.g., "Lactating Cows - Main Farm")
5. Select feed type → **System shows available balance**
6. Enter quantity consumed
7. Add optional notes
8. Save → **Automatic updates:**
   - Program balance reduced
   - Inventory deducted
   - Consumption logged
   - Analytics updated

### Monitoring Balances
- Dashboard shows real-time balances
- Color indicators warn of low stock:
  - 🟢 Green: >50% remaining
  - 🔵 Blue: 20-50% remaining  
  - 🟡 Amber: <20% remaining
  - 🔴 Red: Depleted (0% remaining)

### Requesting More Feed
When balance is low:
1. See alert: "Feed X running low"
2. Go to Feeding & Nutrition module
3. Submit new feed requisition
4. Wait for Feed Officer approval
5. Allocation appears in your program balance

## Data Model

### ProgramFeedBalance
```typescript
{
  program: 'NSS' | 'DCRS' | 'SRRP' | 'SHEEP',
  feedType: string,
  allocatedQuantity: number,
  consumedQuantity: number,
  remainingQuantity: number,
  unit: string,
  lastUpdated: date
}
```

### AnimalGroup
```typescript
{
  name: string,
  program: 'NSS' | 'DCRS' | 'SRRP' | 'SHEEP',
  farm: 'Main' | 'Top' | 'Lower' | 'Ol Magogo',
  category: 'Lactating' | 'Dry' | 'Heifers' | ... ,
  animalCount: number,
  description: string
}
```

### GroupFeedConsumption
```typescript
{
  program: 'NSS' | 'DCRS' | 'SRRP' | 'SHEEP',
  groupId: string,
  groupName: string,
  feedType: string,
  quantity: number,
  unit: string,
  consumptionDate: date,
  recordedBy: string,
  notes?: string
}
```

## Integration Points

### With Feeding & Nutrition Module
- Requisitions approved → Creates program allocations
- Allocations → Populate program feed balances
- Buy/Sell transactions → Update available feeds

### With Inventory Management
- Consumption recorded → Deducts from general inventory
- Transaction created → Links to consumption record
- Stock alerts → Notify if program uses last available

### With Financial Management
- Consumption value tracked → Per program feed costs
- Budget monitoring → Program feed expenses
- Cost per animal → Calculate feed efficiency

## Benefits

✅ **Program Autonomy**: Each program manages their own feeds
✅ **Transparency**: Clear visibility of allocations and usage
✅ **Accountability**: Track who recorded consumption and when
✅ **Planning**: Analytics help forecast future needs
✅ **Efficiency**: Prevent overfeeding or feed wastage
✅ **Budgeting**: Monitor program feed costs
✅ **Compliance**: Complete audit trail of feed usage
✅ **Alerts**: Proactive notifications for low stock
✅ **Group-Based**: Logical organization by animal groups
✅ **Real-Time**: Instant updates across all modules

## Example Scenarios

### Scenario 1: Morning Feeding
1. Staff member selects NSS program
2. Records consumption for "Lactating Cows - Main Farm"
3. Feed: "Dairy Meal 16%" → Shows "450 kg remaining"
4. Enters: 50 kg consumed
5. System updates: 400 kg remaining
6. If <20%, shows amber alert

### Scenario 2: Running Low on Feed
1. Program manager sees: "Hay running low (30 kg remaining)"
2. Submits requisition for 500 kg hay
3. Feed Officer approves 400 kg
4. Allocation added to program balance
5. New balance: 430 kg hay available

### Scenario 3: Analytics Review
1. Manager checks "Analytics" tab
2. Sees: "Lactating Cows group used 350 kg this week"
3. Average: 29 kg per cow
4. Compares to "Dry Cows": 15 kg per cow
5. Adjusts future requisition quantities accordingly

## User Roles & Permissions

### Program Managers
- View their program's feed balances
- Record consumption for their groups
- Submit requisitions when low
- View analytics and reports

### Farm Staff
- Record daily consumption
- View group assignments
- See remaining balances
- Add consumption notes

### Feed Officers
- View all programs
- Approve requisitions
- Monitor overall usage
- Allocate feeds to programs

### Administrators
- Full access to all programs
- Configure animal groups
- Adjust balances if needed
- Generate reports

---

**Last Updated**: November 8, 2024  
**Feature Status**: ✅ Production Ready  
**Integration**: Fully integrated with Feeding & Nutrition, Inventory, and Financial modules
