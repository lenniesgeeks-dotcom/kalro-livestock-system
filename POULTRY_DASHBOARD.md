# Poultry Dashboard - Feature Documentation

## Overview
The Poultry tab on the Dashboard now displays poultry-specific parameters and metrics, completely separate from cattle, goat, and sheep data.

## Key Metrics Displayed

### 1. **Primary KPI Cards**

#### Total Birds
- **Count**: Total number of birds across all active flocks
- **Breakdown**: Number of active flocks
- **Color**: Blue border

#### Eggs Today
- **Count**: Total eggs collected today across all layer flocks
- **Metric**: Average laying percentage (eggs/birds × 100)
- **Color**: Amber border

#### Feed Consumed
- **Amount**: Total feed consumed today (kg)
- **Per Bird**: Average grams consumed per bird
- **Color**: Green border

#### Mortality Rate
- **Percentage**: Overall mortality rate across all flocks
- **Total**: Total number of bird deaths
- **Color**: Red border

### 2. **Secondary Metrics**

#### Layers
- Total number of layer birds
- Number of layer flocks
- Focus: Egg production

#### Broilers
- Total number of broiler birds
- Number of broiler flocks
- Focus: Meat production

#### Houses Occupied
- Number of unique poultry houses in use
- Number of farms with poultry operations

## Charts & Visualizations

### 1. **Egg Production Trend (Line Chart)**
- **Time Period**: Last 7 days
- **Metrics Plotted**:
  - Total eggs collected (amber line)
  - Cracked eggs (red line)
- **Purpose**: Track production trends and identify issues

### 2. **Birds by Farm (Bar Chart)**
- Distribution of birds across different farms
- Helps identify farm capacity and utilization

### 3. **Flock Type Distribution (Pie Chart)**
- Visual breakdown of Layers vs Broilers vs Breeders
- Shows portfolio composition

## Flock Management

### Active Flocks Panel
For each active flock, displays:

#### Basic Information
- Flock name and batch number
- Type badge (Layers/Broilers/Breeders)
- Breed name
- House number and farm location

#### Performance Metrics
- **Current count**: Birds alive today
- **Survival rate**: Percentage surviving from initial count
- **Age**: Age in weeks

#### Type-Specific Metrics

**For Layer Flocks:**
- Today's egg count
- Laying percentage (productivity)
- Good eggs vs cracked/dirty

**For Broiler Flocks:**
- Expected harvest date
- Days remaining until harvest
- Growth timeline

### Color Coding
- **Amber badges**: Layer flocks
- **Blue badges**: Broiler flocks
- **Green text**: Positive metrics (high survival, good laying %)
- **Red text**: Alerts (mortality, cracked eggs)

## Today's Production Summary

For each flock that produced eggs today:

### Egg Quality Breakdown
- **Total Eggs**: All eggs collected
- **Good Eggs**: Saleable quality eggs
- **Cracked Eggs**: Damaged/broken
- **Dirty Eggs**: Need cleaning

### Performance Indicators
- **Laying Percentage**: Productivity rate badge
- **Good Egg Percentage**: Quality metric
- **Feed Consumed**: Daily feed intake (kg)
- **Mortality Count**: Birds lost today

## Data Flow

### Poultry Flock Record
```typescript
{
  name: "Layer Batch A"
  type: "Layers" | "Broilers" | "Breeders"
  breed: "Rhode Island Red"
  batchNumber: "LY-2024-001"
  initialCount: 500
  currentCount: 485
  ageInWeeks: 32
  houseNumber: "House 1"
  farm: "Main"
  program: "NSS"
  status: "Active"
}
```

### Egg Production Record
```typescript
{
  flockId: "flock1"
  date: "2024-11-08"
  eggsCollected: 420
  crackedEggs: 8
  dirtyEggs: 12
  totalBirds: 485
  mortalityCount: 2
  feedConsumed: 48.5 kg
  waterConsumed: 97 liters
  recordedBy: "John Kamau"
}
```

## Key Calculations

### Laying Percentage
```
Laying % = (Eggs Collected / Total Birds) × 100
```
**Industry Standard**: 80-95% for commercial layers in peak production

### Mortality Rate
```
Mortality % = (Initial Count - Current Count) / Initial Count × 100
```
**Target**: <5% for layers, <3% for broilers

### Survival Rate
```
Survival % = (Current Count / Initial Count) × 100
```
**Target**: >95% for layers, >97% for broilers

### Feed Efficiency (Per Bird)
```
Feed per Bird = Total Feed Consumed / Total Birds × 1000 (grams)
```
**Industry Standard**: 
- Layers: 110-130g per day
- Broilers: Varies by age (50-200g per day)

### Good Egg Percentage
```
Good Eggs % = (Total - Cracked - Dirty) / Total × 100
```
**Target**: >95% good eggs

## Alerts & Monitoring

### Automatic Alerts For:
1. **High Mortality**: >2% in 24 hours
2. **Low Production**: <70% laying rate for layers
3. **Feed Issues**: Consumption varies >20% from average
4. **Approaching Harvest**: Broilers within 7 days of target date

### Color-Coded Status:
- 🟢 **Green**: Optimal performance
- 🟡 **Amber**: Needs attention
- 🔴 **Red**: Immediate action required

## Integration with Other Modules

### Feeding & Nutrition Module
- Daily feed consumption tracked
- Feed requisitions for poultry feed
- Feed cost per egg calculated

### Health Management
- Vaccination schedules
- Medication for flocks
- Disease outbreak tracking

### Inventory Management
- Egg inventory (collected, sold, used)
- Feed stock levels
- Medical supplies for poultry

### Financial Management
- Egg sales revenue
- Feed costs
- Per-bird production cost
- Profitability per flock

## Poultry-Specific Features Not in Other Species

1. **Flock-Based Management**: Unlike individual animal tracking for cattle/goats
2. **Daily Egg Production**: Continuous output tracking
3. **Batch Lifecycle**: Clear start and end dates (especially broilers)
4. **House Management**: Physical location tracking by house number
5. **Egg Quality Metrics**: Cracked/dirty egg tracking
6. **Laying Percentage**: Production efficiency metric
7. **Feed-to-Egg Ratio**: Economic efficiency tracking

## Sample Data Included

### 5 Poultry Flocks:
- 2 Layer flocks (NSS program) - 1,065 birds
- 2 Broiler flocks (DCRS program) - 1,755 birds  
- 1 Layer flock (SRRP program) - 295 birds

### 7 Egg Production Records:
- 3 days of production data
- Multiple flocks tracked daily
- Complete quality breakdown

### Total Population:
- **3,115 birds** across 4 farms
- **1,160 eggs** produced on Nov 8, 2024
- **~86% average laying rate**
- **~3% overall mortality rate**

## Usage Scenarios

### Daily Operations
1. Staff opens Poultry dashboard
2. Views today's egg collection numbers
3. Checks laying percentages per flock
4. Notes any mortality issues
5. Monitors feed consumption

### Weekly Planning
1. Review 7-day production trend
2. Identify underperforming flocks
3. Plan feed requisitions based on consumption
4. Schedule upcoming harvests (broilers)

### Monthly Management
1. Calculate feed-to-egg conversion
2. Assess flock profitability
3. Plan new batch acquisitions
4. Review mortality trends

## Future Enhancements

Potential additions:
- Temperature/humidity tracking per house
- Vaccination schedule alerts
- Feed formulation recommendations
- Egg grading (small, medium, large, extra-large)
- Market price integration
- Profitability calculator per flock
- Automated reorder for feed when low

---

**Last Updated**: November 8, 2024  
**Feature Status**: ✅ Production Ready  
**Dashboard Tab**: Poultry (separate from other species)  
**Mock Data**: 5 flocks, 3,115 birds, 7 production records
