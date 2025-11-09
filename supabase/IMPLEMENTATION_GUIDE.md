# KALRO Livestock Management System - Supabase Implementation Guide

Complete step-by-step guide for deploying the KALRO Livestock Management System on Supabase.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Database Schema Implementation](#database-schema-implementation)
4. [Storage Configuration](#storage-configuration)
5. [Authentication Setup](#authentication-setup)
6. [Row Level Security Testing](#row-level-security-testing)
7. [Real-time Subscriptions](#real-time-subscriptions)
8. [Environment Variables](#environment-variables)
9. [Testing](#testing)
10. [Deployment Checklist](#deployment-checklist)
11. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Tools
- [Supabase Account](https://supabase.com/) (free tier available)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (optional but recommended)
- PostgreSQL client (pgAdmin, DBeaver, or psql)
- Git for version control
- Node.js 18+ for frontend application

### Knowledge Requirements
- Basic PostgreSQL/SQL knowledge
- Understanding of Row Level Security (RLS)
- Familiarity with Supabase concepts

---

## Initial Setup

### Step 1: Create Supabase Project

1. **Sign up/Login to Supabase**
   - Go to [https://supabase.com](https://supabase.com)
   - Create a new account or login
   - Click "New Project"

2. **Configure Project Settings**
   ```
   Project Name: KALRO Livestock Management
   Database Password: [Generate strong password - SAVE THIS!]
   Region: Choose closest to Kenya (e.g., ap-southeast-1 Singapore)
   Pricing Plan: Free (or Pro for production)
   ```

3. **Wait for Project Provisioning**
   - This takes 2-3 minutes
   - You'll get your project URL and API keys

4. **Save Your Credentials**
   ```
   Project URL: https://[your-project-ref].supabase.co
   Anon/Public Key: eyJhbGc... (for client-side)
   Service Role Key: eyJhbGc... (for server-side - KEEP SECRET!)
   Database Password: [your-password]
   ```

### Step 2: Access Database

**Option A: Supabase Dashboard (Recommended for Beginners)**
1. Go to your project dashboard
2. Click "SQL Editor" in the left sidebar
3. Ready to execute SQL commands

**Option B: Direct PostgreSQL Connection**
```bash
# Connection string format
postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres

# Example using psql
psql "postgresql://postgres:your-password@db.abcdefghijklm.supabase.co:5432/postgres"
```

**Option C: Supabase CLI (Advanced)**
```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

---

## Database Schema Implementation

### Step 3: Execute Main Schema

1. **Open SQL Editor in Supabase Dashboard**
   - Navigate to SQL Editor
   - Click "New Query"

2. **Run the Schema File**
   - Copy the entire contents of `/supabase/schema.sql`
   - Paste into the SQL Editor
   - Click "Run" or press Ctrl+Enter

3. **Verify Execution**
   ```sql
   -- Check if tables were created
   SELECT table_name 
   FROM information_schema.tables 
   WHERE table_schema = 'public' 
   ORDER BY table_name;
   
   -- Expected: 28 tables
   ```

4. **Check for Errors**
   - Review the output panel
   - All statements should execute successfully
   - If errors occur, see [Troubleshooting](#troubleshooting)

### Step 4: Verify Database Objects

**Check Tables**
```sql
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
```

**Check Views**
```sql
SELECT 
    table_name as view_name
FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY view_name;
```

**Check Functions**
```sql
SELECT 
    routine_name,
    routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
ORDER BY routine_name;
```

**Check Triggers**
```sql
SELECT 
    trigger_name,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY trigger_name;
```

**Check Indexes**
```sql
SELECT 
    schemaname,
    tablename,
    indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

---

## Storage Configuration

### Step 5: Configure Storage Buckets

1. **Navigate to Storage**
   - In Supabase Dashboard, click "Storage"
   - You'll see the storage interface

2. **Execute Storage Configuration**
   - Go back to SQL Editor
   - Open a new query
   - Copy contents of `/supabase/storage-config.sql`
   - Run the entire script

3. **Verify Buckets Created**
   - Go to Storage section
   - You should see 5 buckets:
     - ✅ animal-photos (public)
     - ✅ documents (private)
     - ✅ health-records (private)
     - ✅ avatars (public)
     - ✅ reports (private)

4. **Test Bucket Access**
   ```javascript
   // From your frontend
   const { data, error } = await supabase
     .storage
     .from('animal-photos')
     .list();
   
   console.log('Buckets accessible:', !error);
   ```

### Step 6: Configure Storage Policies

Storage policies should already be created by the `storage-config.sql` script.

**Verify Policies**
```sql
SELECT 
    policyname,
    tablename,
    cmd,
    qual
FROM pg_policies
WHERE schemaname = 'storage'
ORDER BY tablename, policyname;
```

---

## Authentication Setup

### Step 7: Configure Authentication

1. **Enable Email Authentication**
   - Go to Authentication → Settings
   - Under "Auth Providers", ensure Email is enabled
   - Configure Email Templates (optional):
     - Confirmation email
     - Password reset email
     - Magic link email

2. **Configure Site URL**
   ```
   Site URL: http://localhost:5173 (development)
   Site URL: https://your-domain.com (production)
   ```

3. **Add Redirect URLs**
   ```
   Redirect URLs:
   - http://localhost:5173/**
   - https://your-domain.com/**
   ```

4. **Email Settings (Optional)**
   - Go to Project Settings → Auth
   - Configure SMTP settings for custom emails
   - Or use Supabase default email service

### Step 8: Create First Admin User

**Method 1: Through Supabase Dashboard**
1. Go to Authentication → Users
2. Click "Add User"
3. Enter email and password
4. Click "Create User"
5. Note the User ID (UUID)

**Method 2: Through SQL**
```sql
-- After user signs up, promote to admin
UPDATE public.profiles
SET role = 'Admin',
    full_name = 'System Administrator',
    programs = ARRAY['NSS', 'DCRS', 'SRRP', 'SHEEP']::program_type[],
    farms = ARRAY['Main', 'Top', 'Lower', 'Ol Magogo']::farm_type[]
WHERE email = 'admin@kalro.org';
```

**Method 3: Using Auth Signup**
```javascript
// From your frontend
const { data, error } = await supabase.auth.signUp({
  email: 'admin@kalro.org',
  password: 'secure-password-here',
  options: {
    data: {
      full_name: 'System Administrator',
      role: 'Admin'
    }
  }
});
```

### Step 9: Create Profile Trigger for New Users

```sql
-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'Staff')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile automatically
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();
```

---

## Row Level Security Testing

### Step 10: Test RLS Policies

**Create Test Users**
```sql
-- Create test users with different roles
INSERT INTO public.profiles (id, email, full_name, role, programs, farms) VALUES
(gen_random_uuid(), 'vet@test.com', 'Test Veterinarian', 'Veterinarian', ARRAY['NSS']::program_type[], ARRAY['Main']::farm_type[]),
(gen_random_uuid(), 'manager@test.com', 'Test Farm Manager', 'Farm Manager', ARRAY['NSS', 'DCRS']::program_type[], ARRAY['Main', 'Top']::farm_type[]),
(gen_random_uuid(), 'staff@test.com', 'Test Staff', 'Staff', ARRAY['NSS']::program_type[], ARRAY['Main']::farm_type[]);
```

**Test Animal Access**
```sql
-- Test as different users
SET LOCAL role = authenticated;
SET LOCAL request.jwt.claims.sub = '[user-uuid]';

-- Try to select animals
SELECT * FROM public.animals LIMIT 5;

-- Try to insert animal (should fail for non-managers)
INSERT INTO public.animals (tag_number, species, breed, sex, farm, program, status, birth_date)
VALUES ('TEST-001', 'Cattle', 'Friesian', 'Female', 'Main', 'NSS', 'Heifer', '2024-01-01');
```

**Test Feed Requisitions**
```sql
-- Test as farm manager
SELECT * FROM public.feed_requisitions WHERE program = 'NSS';

-- Try to view other program's requisitions (should be filtered by RLS)
SELECT * FROM public.feed_requisitions WHERE program = 'SRRP';
```

### Step 11: Verify RLS is Enabled

```sql
-- Check RLS status for all tables
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- All tables should have rowsecurity = true
```

---

## Real-time Subscriptions

### Step 12: Enable Real-time

1. **In Supabase Dashboard**
   - Go to Database → Replication
   - Enable replication for tables you want real-time on:
     - ✅ animals
     - ✅ milk_records
     - ✅ health_records
     - ✅ notifications
     - ✅ feed_requisitions
     - ✅ poultry_egg_production

2. **Via SQL**
```sql
-- Enable replication for specific tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.animals;
ALTER PUBLICATION supabase_realtime ADD TABLE public.milk_records;
ALTER PUBLICATION supabase_realtime ADD TABLE public.health_records;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.feed_requisitions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.poultry_egg_production;
```

3. **Test Real-time in Frontend**
```javascript
// Subscribe to animal changes
const channel = supabase
  .channel('animals-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'animals'
    },
    (payload) => {
      console.log('Change received!', payload);
    }
  )
  .subscribe();
```

---

## Environment Variables

### Step 13: Configure Frontend Environment

Create a `.env` file in your frontend project:

```bash
# .env
VITE_SUPABASE_URL=https://[your-project-ref].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...your-anon-key
```

Create a `.env.local` for local development:
```bash
# .env.local
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=eyJhbGc...local-anon-key
```

### Step 14: Initialize Supabase Client

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Database types (generate with Supabase CLI)
export type Database = {
  public: {
    Tables: {
      animals: {
        Row: {
          id: string;
          tag_number: string;
          // ... other fields
        };
        Insert: {
          // ... insert types
        };
        Update: {
          // ... update types
        };
      };
      // ... other tables
    };
  };
};
```

---

## Testing

### Step 15: Test Database Operations

**Test Animal CRUD**
```sql
-- Create
INSERT INTO public.animals (
    tag_number, name, species, breed, sex, farm, program, 
    status, birth_date, registration_date
) VALUES (
    'TEST-001', 'Test Bella', 'Cattle', 'Friesian', 'Female', 
    'Main', 'NSS', 'Heifer', '2023-01-15', CURRENT_DATE
) RETURNING *;

-- Read
SELECT * FROM public.animals WHERE tag_number = 'TEST-001';

-- Update
UPDATE public.animals 
SET current_weight = 350.5 
WHERE tag_number = 'TEST-001';

-- Delete (soft delete - set inactive)
UPDATE public.animals 
SET is_active = FALSE, exit_date = CURRENT_DATE, exit_reason = 'Test'
WHERE tag_number = 'TEST-001';
```

**Test Milk Records**
```sql
-- Get animal for testing
SELECT id FROM public.animals WHERE tag_number = 'NSS-23-001' LIMIT 1;

-- Insert milk record
INSERT INTO public.milk_records (
    animal_id, date, lactation_number, days_in_milk,
    morning_yield, evening_yield, total_yield, recorded_by
) VALUES (
    '[animal-id-from-above]', CURRENT_DATE, 1, 120,
    15.5, 14.2, 29.7, '[user-id]'
);

-- Verify lactation totals updated
SELECT * FROM public.lactations WHERE animal_id = '[animal-id]';
```

**Test Feed Requisitions**
```sql
-- Create requisition
INSERT INTO public.feed_requisitions (
    program, requested_by, status, notes
) VALUES (
    'NSS', 'Test User', 'Pending', 'Monthly feed requirement'
) RETURNING id;

-- Add items
INSERT INTO public.feed_requisition_items (
    requisition_id, feed_type, requested_quantity, 
    unit, unit_cost, total_cost
) VALUES (
    '[requisition-id-from-above]', 'Dairy Meal 16%', 500,
    'kg', 65, 32500
);
```

**Test Views**
```sql
-- Test active animals summary
SELECT * FROM active_animals_summary;

-- Test current lactations
SELECT * FROM current_lactations_summary LIMIT 10;

-- Test feed inventory status
SELECT * FROM feed_inventory_status;

-- Test low stock alerts
SELECT * FROM low_stock_alerts;
```

**Test Functions**
```sql
-- Test get offspring
SELECT * FROM get_animal_offspring('[parent-animal-id]');

-- Test program statistics
SELECT get_program_statistics('NSS'::program_type);

-- Test feed requirements calculation
SELECT * FROM calculate_feed_requirements('NSS'::program_type, 30);
```

### Step 16: Test Storage

**Upload Test File**
```javascript
// Upload animal photo
const file = new File(['test'], 'test-animal.jpg', { type: 'image/jpeg' });

const { data, error } = await supabase.storage
  .from('animal-photos')
  .upload(`${userId}/test-animal.jpg`, file);

console.log('Upload result:', { data, error });
```

**Download Test File**
```javascript
const { data, error } = await supabase.storage
  .from('animal-photos')
  .download(`${userId}/test-animal.jpg`);

console.log('Download result:', { data, error });
```

**Get Public URL**
```javascript
const { data } = supabase.storage
  .from('animal-photos')
  .getPublicUrl(`${userId}/test-animal.jpg`);

console.log('Public URL:', data.publicUrl);
```

### Step 17: Performance Testing

**Check Query Performance**
```sql
-- Enable query timing
\timing on

-- Test complex query
EXPLAIN ANALYZE
SELECT 
    a.*,
    COUNT(mr.id) as milk_record_count,
    AVG(mr.total_yield) as avg_daily_milk
FROM public.animals a
LEFT JOIN public.milk_records mr ON mr.animal_id = a.id
WHERE a.is_active = TRUE
  AND a.program = 'NSS'
GROUP BY a.id;
```

**Check Index Usage**
```sql
-- Check if indexes are being used
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan as index_scans,
    idx_tup_read as tuples_read,
    idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] All SQL scripts executed successfully
- [ ] No SQL errors in logs
- [ ] All tables created (28 tables)
- [ ] All views created (13 views)
- [ ] All functions created (15+ functions)
- [ ] All triggers created (12+ triggers)
- [ ] RLS enabled on all tables
- [ ] Storage buckets created (5 buckets)
- [ ] Storage policies configured
- [ ] First admin user created
- [ ] Test data inserted and verified
- [ ] All CRUD operations tested
- [ ] Real-time subscriptions working
- [ ] Performance tests passed

### Post-Deployment

- [ ] Environment variables configured
- [ ] Frontend connected to Supabase
- [ ] Authentication working
- [ ] User registration working
- [ ] File uploads working
- [ ] Notifications working
- [ ] Real-time updates working
- [ ] All views rendering correctly
- [ ] Mobile responsive
- [ ] Error handling implemented
- [ ] Loading states implemented

### Security

- [ ] Service role key kept secret
- [ ] RLS policies tested thoroughly
- [ ] Storage policies tested
- [ ] No SQL injection vulnerabilities
- [ ] Rate limiting configured
- [ ] HTTPS enforced
- [ ] CORS configured correctly
- [ ] API keys rotated if needed

### Monitoring

- [ ] Error logging set up
- [ ] Performance monitoring enabled
- [ ] Database backups scheduled
- [ ] Alert notifications configured
- [ ] Usage metrics tracked

---

## Troubleshooting

### Common Issues

**Issue 1: "Permission denied for schema public"**
```sql
-- Solution: Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;
```

**Issue 2: RLS blocks all queries**
```sql
-- Check if RLS is too restrictive
SELECT * FROM public.animals; -- Returns nothing?

-- Temporarily disable RLS for testing (NOT for production!)
ALTER TABLE public.animals DISABLE ROW LEVEL SECURITY;

-- Test query
SELECT * FROM public.animals LIMIT 5;

-- Re-enable RLS
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;
```

**Issue 3: Triggers not firing**
```sql
-- Check trigger status
SELECT 
    trigger_name,
    event_object_table,
    action_timing,
    event_manipulation,
    action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table;

-- Check if trigger function exists
SELECT routine_name
FROM information_schema.routines
WHERE routine_name = 'calculate_lactation_totals';
```

**Issue 4: Storage upload fails**
```sql
-- Check storage policies
SELECT *
FROM pg_policies
WHERE schemaname = 'storage'
AND tablename = 'objects';

-- Check bucket exists
SELECT * FROM storage.buckets;
```

**Issue 5: Foreign key constraint violation**
```sql
-- Find the constraint
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name = '[your-table]';
```

**Issue 6: View returns no data**
```sql
-- Check underlying tables
SELECT * FROM public.animals LIMIT 5;
SELECT * FROM public.lactations LIMIT 5;

-- Test view query directly
SELECT 
    a.tag_number,
    l.lactation_number
FROM public.animals a
JOIN public.lactations l ON l.animal_id = a.id
WHERE l.status = 'Active'
LIMIT 5;
```

### Getting Help

1. **Check Supabase Logs**
   - Dashboard → Logs
   - Filter by error level

2. **Check Database Logs**
   ```sql
   -- View recent errors
   SELECT * FROM pg_stat_activity 
   WHERE state = 'active' 
   ORDER BY query_start DESC;
   ```

3. **Supabase Community**
   - Discord: https://discord.supabase.com
   - GitHub Discussions: https://github.com/supabase/supabase/discussions
   - Documentation: https://supabase.com/docs

4. **Stack Overflow**
   - Tag: `supabase`
   - Tag: `postgresql`

---

## Next Steps

After successful implementation:

1. **Seed Sample Data**
   - Add sample animals
   - Add sample health records
   - Add sample milk production data

2. **Set Up Backup Schedule**
   - Supabase Pro: Automatic daily backups
   - Free tier: Manual backups recommended

3. **Configure Monitoring**
   - Set up error alerts
   - Monitor database performance
   - Track API usage

4. **User Training**
   - Create user manual
   - Train farm staff
   - Document workflows

5. **Maintenance Plan**
   - Regular backups
   - Database optimization
   - Security updates

---

## Additional Resources

### Documentation
- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

### Tools
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [pgAdmin](https://www.pgadmin.org/)
- [DBeaver](https://dbeaver.io/)

### Learning Resources
- [Supabase YouTube Channel](https://www.youtube.com/@Supabase)
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [RLS Best Practices](https://supabase.com/docs/guides/database/postgres/row-level-security)

---

## Support

For issues specific to KALRO implementation:
- Contact: [Your Email]
- Documentation: [Your Docs URL]
- Repository: [Your GitHub URL]

---

**Last Updated:** November 9, 2024
**Version:** 1.0.0
**Author:** KALRO Development Team
