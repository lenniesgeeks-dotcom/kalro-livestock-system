# KALRO Naivasha Livestock Management - Quick Reference

## 🚀 Quick Start

### Running the Application
```bash
npm install
npm run dev
```

### Login Credentials (Mock)
- **Email**: Any email
- **Password**: Any password (mock auth)

---

## 📂 Key Files

### Core Application
- `/App.tsx` - Main application shell
- `/lib/data.ts` - Data types and mock data
- `/styles/globals.css` - Global styles + Tailwind config

### Main Components
- `/components/Dashboard.tsx` - Main dashboard
- `/components/AnimalRegistry.tsx` - Animal listing
- `/components/AddAnimalForm.tsx` - Add animal wizard
- `/components/ProgramFeedManagement.tsx` - Program feed allocation

---

## 🎨 Design System

### KALRO Brand Colors
```css
Primary Green: #00a652
Secondary Green: #006b37  
Brown (Links): #9c633a
```

### Typography
Defined in `globals.css` - DO NOT override with Tailwind font classes unless specifically requested

---

## 📊 Data Structure

### Species & Programs
```typescript
Species: 'Cattle' | 'Goat' | 'Sheep' | 'Poultry'
Programs: 'NSS' | 'DCRS' | 'SRRP' | 'SHEEP'

Mapping:
  Cattle   → NSS, DCRS
  Goat     → SRRP
  Sheep    → SHEEP
  Poultry  → NSS, DCRS, SRRP
```

### Validation Utilities
```typescript
import { 
  isValidSpeciesProgramCombination,
  getAvailableProgramsForSpecies,
  getSpeciesForProgram
} from './lib/data';

// Check validity
if (isValidSpeciesProgramCombination('Cattle', 'NSS')) {
  // Valid combination
}

// Get programs for species
const programs = getAvailableProgramsForSpecies('Goat'); 
// Returns: ['SRRP']

// Get species for program
const species = getSpeciesForProgram('NSS'); 
// Returns: ['Cattle', 'Poultry']
```

---

## 🧩 Component Patterns

### Using DockableForm
```typescript
import DockableForm from './DockableForm';

<DockableForm
  trigger={<Button>Open Form</Button>}
  title="Form Title"
  description="Form description"
  footer={<Button>Save</Button>}
>
  {/* Form content here */}
</DockableForm>
```

### Scrollable Form Tab Pattern
```typescript
<CardContent className="pt-6 pb-0">
  {/* Scrollable content */}
  <div className="max-h-[calc(100vh-300px)] overflow-y-auto pr-2 pb-6 space-y-4">
    {/* Form fields */}
  </div>
  
  {/* Sticky buttons */}
  <div className="sticky bottom-0 bg-white border-t pt-4 pb-4 mt-4">
    <Button variant="outline">Cancel</Button>
    <Button>Next</Button>
  </div>
</CardContent>
```

---

## 🎯 Common Tasks

### Adding a New Menu Item
1. Add to View type in App.tsx
2. Import component
3. Add to menuStructure array
4. Add rendering condition

### Creating New Form
1. Use DockableForm wrapper
2. Follow scrollable pattern
3. Add species/program filtering if needed
4. Include Cancel/Back/Next buttons

### Adding New Animal Species
1. Update Species type in `/lib/data.ts`
2. Add to SPECIES_PROGRAM_MAP
3. Update breed lists in AddAnimalForm
4. Update filters in AnimalRegistry
5. Add icon to Dashboard if needed

---

## 🔍 Navigation Structure

```
View Type          Component                 Menu Location
-----------------------------------------------------------------
'landing'          LandingPage               Home
'dashboard'        Dashboard                 Dashboard
'registry'         AnimalRegistry            Animal Management
'breeding'         BreedingManagement        Breeding & Reproduction
'milk'             MilkProduction            Performance Tracking
'health'           HealthManagement          Health & Nutrition
'feeding'          FeedingNutrition          Health & Nutrition
'program-feed-mgmt' ProgramFeedManagement    Health & Nutrition
'inventory'        InventoryManagement       Inventory
'financial'        FinancialManagement       Financial Management
'reports'          Reports                   Reports
'users'            UserRoles                 Users & Roles
```

---

## 🛠️ Useful Commands

### Development
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Code Quality
```bash
npm run lint         # Run ESLint (if configured)
npm run format       # Format code (if configured)
```

---

## 📦 Key Dependencies

```json
{
  "react": "^18.x",
  "react-router-dom": "^6.x",
  "lucide-react": "latest",
  "recharts": "^2.x",
  "sonner": "2.0.3",
  "react-hook-form": "7.55.0"
}
```

---

## 🐛 Common Issues & Solutions

### Issue: Dropdown not filtering by species
**Solution**: Check if SPECIES_PROGRAM_MAP is imported and used correctly

### Issue: Form buttons not visible when scrolling
**Solution**: Ensure sticky positioning and pb-0 on CardContent

### Issue: TypeScript errors on data types
**Solution**: Import types from `/lib/data.ts`, not defining locally

### Issue: Navigation not working
**Solution**: Check View type includes the view, and rendering condition exists

---

## 🎓 Best Practices

### DO ✅
- Use TypeScript types from `/lib/data.ts`
- Follow existing component patterns
- Use DockableForm for side panels
- Validate species-program combinations
- Test on multiple browsers

### DON'T ❌
- Override font sizes/weights with Tailwind (use globals.css defaults)
- Create new form patterns (use DockableForm)
- Hard-code species-program relationships
- Skip TypeScript type definitions
- Ignore role-based access rules

---

## 🔐 Role-Based Access

### Roles
```typescript
'Farm Manager'          // Full access
'Finance Officer'       // Full access including financials
'Veterinary Officer'    // Health, breeding, mortality
'Farm Assistant'        // Basic data entry
```

### Checking Access
```typescript
const hasFinancialAccess = 
  userRole === 'Finance Officer' || 
  userRole === 'Farm Manager';

// In menu structure:
...(hasFinancialAccess ? [
  { id: 'financial', label: 'Financial Management', icon: DollarSign }
] : [])
```

---

## 📱 Keyboard Shortcuts

```
Cmd/Ctrl + K    → Global Search
Escape          → Close modals/forms
Tab             → Navigate form fields
Enter           → Submit/Confirm
```

---

## 🎨 UI Components

### ShadCN Components Available
All 43 ShadCN components in `/components/ui/`:
- Button, Input, Select, Textarea
- Card, Table, Dialog, Sheet
- Badge, Alert, Toast
- And 33 more...

### Import Pattern
```typescript
import { Button } from './components/ui/button';
import { Card, CardContent } from './components/ui/card';
```

---

## 📊 Mock Data Location

All mock data in `/lib/data.ts`:
```typescript
export const animals: Animal[] = [...]
export const milkRecords: MilkRecord[] = [...]
export const healthRecords: HealthRecord[] = [...]
// etc...
```

---

## 🚨 Emergency Fixes

### App Won't Load
1. Check console for errors
2. Verify all imports resolve
3. Check type definitions match usage
4. Clear browser cache

### Form Not Submitting
1. Check form validation
2. Verify button onClick handlers
3. Check species-program validation
4. Review console errors

### Navigation Broken
1. Verify View type includes all views
2. Check menuStructure array
3. Verify rendering conditions
4. Check import statements

---

## 📞 Getting Help

### Documentation
- `/FINAL_SYSTEM_REVIEW.md` - Complete system review
- `/IMPLEMENTATION_CHECKLIST.md` - Implementation status
- `/DEPLOYMENT_READY_SUMMARY.md` - Deployment guide

### Code Comments
Components include inline comments explaining:
- Complex logic
- Data flow
- Integration points
- Special considerations

---

## ✅ Pre-Commit Checklist

Before committing code:
- [ ] TypeScript compiles without errors
- [ ] No console errors in browser
- [ ] All imports resolve
- [ ] Component renders correctly
- [ ] Navigation still works
- [ ] Forms still functional
- [ ] No hardcoded values (use types)

---

## 🎯 Quick Wins

### Need to add a new breed?
Update AddAnimalForm.tsx → breedsBySpecies object

### Need to add a new farm?
Update Farm type in data.ts → Update all farm dropdowns

### Need to change colors?
Update CSS variables in globals.css

### Need to add a report?
Add to Reports.tsx → reportTemplates array

---

**Last Updated**: November 8, 2024  
**Version**: 1.0  
**Status**: Production Ready
