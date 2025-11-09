# KALRO Livestock Management System - Supabase Backend

Complete backend implementation for the KALRO Naivasha Livestock and Herd Management System using Supabase.

## 📁 File Structure

```
supabase/
├── README.md                    # This file
├── IMPLEMENTATION_GUIDE.md      # Step-by-step setup guide
├── schema.sql                   # Complete database schema
├── storage-config.sql           # Storage buckets and policies
└── quick-queries.sql            # Common SQL queries reference
```

## 🚀 Quick Start

### 1. Prerequisites
- Supabase account ([Sign up here](https://supabase.com))
- PostgreSQL knowledge (basic)
- Project repository cloned locally

### 2. Create Supabase Project
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click "New Project"
3. Fill in project details:
   - **Name:** KALRO Livestock Management
   - **Database Password:** Generate and save securely
   - **Region:** Choose closest to Kenya (Singapore/Mumbai)

### 3. Deploy Schema
```sql
-- In Supabase SQL Editor:
-- 1. Copy contents of schema.sql
-- 2. Paste and run (Ctrl+Enter)
-- 3. Wait for completion (~30 seconds)
```

### 4. Configure Storage
```sql
-- In Supabase SQL Editor:
-- 1. Copy contents of storage-config.sql
-- 2. Paste and run
-- 3. Verify buckets in Storage section
```

### 5. Create Admin User
```sql
-- After first user signs up, promote to admin:
UPDATE public.profiles
SET role = 'Admin',
    programs = ARRAY['NSS', 'DCRS', 'SRRP', 'SHEEP']::program_type[],
    farms = ARRAY['Main', 'Top', 'Lower', 'Ol Magogo']::farm_type[]
WHERE email = 'admin@kalro.org';
```

### 6. Connect Frontend
```typescript
// In your frontend .env file:
VITE_SUPABASE_URL=https://[your-project-ref].supabase.co
VITE_SUPABASE_ANON_KEY=[your-anon-key]
```

## 📚 Documentation

### Complete Implementation Guide
👉 See [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for detailed instructions

### Quick Reference
👉 See [quick-queries.sql](./quick-queries.sql) for common operations

## 🗄️ Database Overview

### Tables (28 Total)
| Category | Tables |
|----------|--------|
| **Core** | `profiles`, `animals`, `weight_records`, `lactations`, `milk_records` |
| **Breeding** | `breeding_events`, `pregnancy_checks` |
| **Health** | `health_records`, `medical_inventory` |
| **Movement** | `movements` |
| **Feed** | `feed_inventory`, `feed_requisitions`, `feed_requisition_items`, `feed_allocations`, `animal_groups`, `feed_records`, `program_feed_balances` |
| **Poultry** | `poultry_flocks`, `poultry_egg_production` |
| **Inventory** | `semen_tanks`, `semen_straws`, `supply_inventory`, `inventory_transactions` |
| **System** | `notifications`, `audit_logs`, `system_settings`, `documents` |

### Views (13 Total)
- `active_animals_summary` - Animal counts by program/farm
- `current_lactations_summary` - Active lactations with stats
- `feed_inventory_status` - Inventory status with alerts
- `program_feed_summary` - Feed allocation/consumption
- `pending_requisitions_summary` - Pending feed requests
- `animal_health_summary` - Health record overview
- `breeding_success_rate` - Breeding performance metrics
- `poultry_production_summary` - Egg production stats
- `low_stock_alerts` - Items below reorder level
- `expiring_items_alert` - Items expiring soon
- `animal_pedigree_view` - 3-generation pedigree
- `financial_summary_by_program` - Cost tracking

### Functions (15+ Total)
- `update_updated_at_column()` - Auto-timestamp updates
- `calculate_lactation_totals()` - Milk production summaries
- `update_animal_current_weight()` - Weight tracking
- `update_feed_inventory_on_transaction()` - Inventory management
- `get_animal_offspring()` - Pedigree queries
- `get_program_statistics()` - Analytics
- And more...

### Triggers (12+ Total)
- Automatic timestamp updates
- Lactation total calculations
- Feed inventory updates
- Notification creation
- Pedigree tracking
- And more...

## 🔐 Security Features

### Row Level Security (RLS)
✅ Enabled on all tables
✅ Role-based access control
✅ Program/farm-based filtering
✅ User-specific data isolation

### Storage Security
✅ Public buckets for photos
✅ Private buckets for documents
✅ Role-based upload/download
✅ File type validation

### Authentication
✅ Email/password authentication
✅ Session management
✅ Password reset flow
✅ Email verification

## 📊 Key Features

### Species-Program Validation
```sql
-- Enforced at database level:
Cattle  → NSS, DCRS
Goat    → SRRP
Sheep   → SHEEP
Poultry → Any program
```

### Automatic Calculations
- **Lactation Totals:** Auto-calculated on milk record insert
- **Feed Balances:** Real-time allocation/consumption tracking
- **Weight Updates:** Latest weight auto-set on animal
- **Inventory Levels:** Auto-updated on transactions

### Real-time Features
- Animal updates
- Milk records
- Health alerts
- Notifications
- Feed requisitions
- Egg production

## 🛠️ Common Operations

### Register New Animal
```sql
INSERT INTO public.animals (
    tag_number, species, breed, sex, farm, program,
    status, birth_date
) VALUES (
    'NSS-24-100', 'Cattle', 'Friesian', 'Female',
    'Main', 'NSS', 'Heifer', '2023-06-15'
);
```

### Record Milk Production
```sql
INSERT INTO public.milk_records (
    animal_id, date, lactation_number, days_in_milk,
    morning_yield, evening_yield, total_yield, recorded_by
) VALUES (
    '[animal-id]', CURRENT_DATE, 2, 150,
    15.5, 14.2, 29.7, '[user-id]'
);
```

### Create Feed Requisition
```sql
INSERT INTO public.feed_requisitions (
    program, requested_by, notes
) VALUES (
    'NSS', 'John Kamau', 'Monthly feed requirement'
);
```

See [quick-queries.sql](./quick-queries.sql) for more examples.

## 📈 Performance

### Optimized Indexes
- Primary keys on all tables
- Foreign key indexes
- Frequently queried fields
- Composite indexes for common joins

### Query Performance
- Views for complex queries
- Materialized views option available
- Query optimization via EXPLAIN ANALYZE

## 🔄 Data Flow

### Animal Registration Flow
```
1. User enters animal data
2. Frontend validates
3. Insert into animals table
4. Trigger creates profile record
5. RLS checks permissions
6. Data saved
7. Real-time update sent
```

### Milk Recording Flow
```
1. Staff records milk yield
2. Insert into milk_records
3. Trigger updates lactation totals
4. Feed balance updated
5. View refreshes dashboard
6. Notifications sent if anomaly
```

### Feed Requisition Flow
```
1. Manager creates requisition
2. Items added to requisition_items
3. Admin reviews and approves
4. Allocation created
5. Program balance updated
6. Consumption tracked
7. Inventory updated
```

## 🧪 Testing

### Test User Roles
```sql
-- Create test users for each role
INSERT INTO public.profiles (id, email, full_name, role) VALUES
('[uuid]', 'admin@test.com', 'Test Admin', 'Admin'),
('[uuid]', 'vet@test.com', 'Test Vet', 'Veterinarian'),
('[uuid]', 'manager@test.com', 'Test Manager', 'Farm Manager'),
('[uuid]', 'staff@test.com', 'Test Staff', 'Staff');
```

### Test RLS Policies
```sql
-- Test as different users
SET LOCAL role = authenticated;
SET LOCAL request.jwt.claims.sub = '[user-uuid]';

-- Try operations
SELECT * FROM public.animals;
INSERT INTO public.animals (...) VALUES (...);
```

### Verify Data Integrity
```sql
-- Check constraints
SELECT * FROM information_schema.table_constraints
WHERE constraint_schema = 'public';

-- Check triggers
SELECT * FROM information_schema.triggers
WHERE trigger_schema = 'public';
```

## 📦 Storage Buckets

| Bucket | Access | Purpose |
|--------|--------|---------|
| `animal-photos` | Public | Animal profile pictures |
| `documents` | Private | General documents |
| `health-records` | Private | Veterinary documents |
| `avatars` | Public | User profile pictures |
| `reports` | Private | Generated reports |

## 🔔 Notifications

### Automatic Notifications
- ✅ Low stock alerts
- ✅ Expiring items
- ✅ Animal exits
- ✅ Health issues
- ✅ Pending requisitions

### Custom Notifications
```sql
INSERT INTO public.notifications (user_id, title, message, type)
VALUES (
    '[user-id]',
    'Custom Alert',
    'Your custom message',
    'Info'
);
```

## 🐛 Troubleshooting

### Common Issues

**1. RLS blocks all queries**
```sql
-- Check policies
SELECT * FROM pg_policies WHERE schemaname = 'public';

-- Temporarily disable for testing (NOT production!)
ALTER TABLE public.animals DISABLE ROW LEVEL SECURITY;
```

**2. Triggers not firing**
```sql
-- Check trigger status
SELECT * FROM information_schema.triggers
WHERE trigger_schema = 'public';
```

**3. Storage upload fails**
```sql
-- Check bucket exists
SELECT * FROM storage.buckets;

-- Check storage policies
SELECT * FROM pg_policies WHERE schemaname = 'storage';
```

See [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for more troubleshooting.

## 📝 Maintenance

### Regular Tasks
- [ ] Weekly: Review audit logs
- [ ] Weekly: Check low stock alerts
- [ ] Monthly: Archive old notifications
- [ ] Monthly: Review inactive users
- [ ] Quarterly: Database vacuum
- [ ] Quarterly: Index optimization

### Backup Strategy
```sql
-- Supabase Pro: Automatic daily backups
-- Free tier: Manual exports recommended

-- Export critical data
pg_dump -h [host] -U postgres -d postgres -t public.animals > animals_backup.sql
```

## 🎯 Next Steps

1. ✅ Complete schema deployment
2. ✅ Configure storage
3. ✅ Set up authentication
4. ✅ Create admin user
5. ⏳ Seed sample data
6. ⏳ Connect frontend
7. ⏳ Test all features
8. ⏳ Deploy to production

## 📖 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Storage Guide](https://supabase.com/docs/guides/storage)

## 🆘 Support

### Issues & Questions
- Check [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)
- Review [quick-queries.sql](./quick-queries.sql)
- Supabase Discord: https://discord.supabase.com
- GitHub Issues: [Your repo issues]

### KALRO Team
- Technical Lead: [Name]
- Database Admin: [Name]
- Support Email: support@kalro.org

## 📄 License

This project is proprietary to KALRO (Kenya Agricultural and Livestock Research Organization).

---

**Last Updated:** November 9, 2024  
**Version:** 1.0.0  
**Status:** Production Ready  
**Database Schema Version:** 1.0
