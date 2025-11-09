# Deployment Guide - KALRO Livestock Management System

## 🎯 Overview

This guide will help you deploy the KALRO Livestock Management System to production.

## 📋 Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Supabase database schema deployed
- [ ] Storage buckets created and configured
- [ ] RLS policies tested
- [ ] All features tested in staging
- [ ] Performance tested
- [ ] Security audit completed
- [ ] Backup strategy in place

## 🚀 Deployment Options

### Option 1: Vercel (Recommended for React Apps)

#### 1. Install Vercel CLI
```bash
npm install -g vercel
```

#### 2. Login to Vercel
```bash
vercel login
```

#### 3. Deploy
```bash
vercel
```

#### 4. Set Environment Variables
In Vercel Dashboard:
1. Go to your project → Settings → Environment Variables
2. Add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Redeploy

#### 5. Custom Domain (Optional)
1. Go to Settings → Domains
2. Add your custom domain (e.g., livestock.kalro.org)
3. Configure DNS as instructed

### Option 2: Netlify

#### 1. Install Netlify CLI
```bash
npm install -g netlify-cli
```

#### 2. Build the project
```bash
npm run build
```

#### 3. Deploy
```bash
netlify deploy --prod
```

#### 4. Configure Environment Variables
In Netlify Dashboard:
1. Site settings → Environment variables
2. Add your Supabase credentials

### Option 3: AWS Amplify

#### 1. Install Amplify CLI
```bash
npm install -g @aws-amplify/cli
```

#### 2. Initialize
```bash
amplify init
```

#### 3. Deploy
```bash
amplify publish
```

## 🗄️ Database Deployment

### Supabase Setup

#### 1. Create Supabase Project
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create new project
3. Note your project URL and anon key

#### 2. Run Schema Migration
```sql
-- In Supabase SQL Editor, run:
-- /supabase/comprehensive-schema.sql
```

#### 3. Create Storage Buckets
```sql
-- Run: /supabase/storage-config.sql
```

#### 4. Configure RLS Policies
RLS policies are included in the schema. Verify they're active:
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

#### 5. Create Initial Admin User
In Supabase Authentication:
1. Go to Authentication → Users
2. Add new user (admin)
3. Manually insert into profiles table:
```sql
INSERT INTO public.profiles (id, email, full_name, role, is_active)
VALUES (
  'user-uuid-from-auth',
  'admin@kalro.org',
  'Admin User',
  'Admin',
  TRUE
);
```

## 🔐 Environment Variables

### Production Environment
```bash
# .env.production
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_NAME="KALRO Livestock Management System"
VITE_APP_VERSION="2.0.0"
```

### Security Considerations
- Never commit `.env` files to git
- Use environment-specific configurations
- Rotate keys regularly
- Use Supabase service role key only server-side

## 🌐 Domain Configuration

### Custom Domain Setup

#### For Vercel:
1. Add domain in Vercel dashboard
2. Update DNS records:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21
   
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

#### For Netlify:
1. Add domain in Netlify dashboard
2. Update DNS records as instructed

#### SSL Certificate
Both Vercel and Netlify provide automatic SSL certificates via Let's Encrypt.

## 📊 Monitoring and Analytics

### Vercel Analytics
```bash
npm install @vercel/analytics
```

```typescript
// Add to App.tsx
import { Analytics } from '@vercel/analytics/react';

export default function App() {
  return (
    <>
      <YourApp />
      <Analytics />
    </>
  );
}
```

### Sentry Error Tracking
```bash
npm install @sentry/react
```

```typescript
// Add to App.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm test
      
    - name: Build
      run: npm run build
      env:
        VITE_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
        VITE_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
        
    - name: Deploy to Vercel
      run: vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

## 💾 Backup Strategy

### Database Backups

#### Automated Supabase Backups
Supabase Pro plan includes:
- Daily automated backups (7-day retention)
- Point-in-time recovery

#### Manual Backup
```bash
# Using Supabase CLI
supabase db dump -f backup.sql

# Using pg_dump
pg_dump -h db.your-project.supabase.co \
  -U postgres \
  -d postgres \
  > backup_$(date +%Y%m%d).sql
```

### File Storage Backup
```bash
# Backup Supabase storage
supabase storage download --all
```

## 🔍 Performance Optimization

### Build Optimizations
```javascript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          'chart-vendor': ['recharts'],
        },
      },
    },
  },
});
```

### CDN Configuration
Enable edge caching on Vercel/Netlify for static assets.

### Image Optimization
Use Supabase image transformations:
```typescript
const imageUrl = supabase.storage
  .from('documents')
  .getPublicUrl('photo.jpg', {
    transform: {
      width: 500,
      height: 500,
      quality: 80,
    },
  });
```

## 🧪 Post-Deployment Testing

### Smoke Tests
1. Login functionality
2. Animal registration
3. Data retrieval
4. Report generation
5. File uploads

### Performance Tests
```bash
# Using Lighthouse
npm install -g @lhci/cli
lhci autorun
```

### Security Tests
1. Check RLS policies work
2. Test unauthorized access attempts
3. Verify CORS settings
4. Check SSL certificate

## 📱 Mobile Responsiveness

Test on various devices:
- Desktop (1920x1080)
- Tablet (768x1024)
- Mobile (375x667)

Use Chrome DevTools device emulation.

## 🔔 Notifications Setup

### Email Notifications (Supabase Auth)
Configure in Supabase Dashboard:
1. Authentication → Email Templates
2. Customize templates
3. Configure SMTP (optional)

### Push Notifications (Optional)
```bash
npm install @supabase/supabase-js
```

## 📈 Scaling Considerations

### Database Scaling
- Upgrade Supabase plan as needed
- Monitor query performance
- Add indexes for slow queries
- Use database connection pooling

### Frontend Scaling
- Enable CDN
- Implement lazy loading
- Use code splitting
- Optimize bundle size

## 🆘 Troubleshooting

### Common Issues

**Issue**: Build fails with TypeScript errors
**Solution**: Run `npm run lint` and fix all errors

**Issue**: Environment variables not working
**Solution**: Prefix with `VITE_` for Vite apps

**Issue**: Supabase connection fails
**Solution**: Check URL and key, verify CORS settings

**Issue**: Images not loading
**Solution**: Check storage bucket permissions

## 📞 Support

For deployment support:
- Email: devops@kalro.org
- Documentation: See `/supabase/` folder
- GitHub Issues: [Create an issue]

## ✅ Launch Checklist

Final checks before going live:

- [ ] All tests passing
- [ ] Production environment variables set
- [ ] Database schema deployed
- [ ] RLS policies active
- [ ] Storage buckets configured
- [ ] SSL certificate active
- [ ] Custom domain configured
- [ ] Monitoring enabled
- [ ] Backup strategy in place
- [ ] Team trained on system
- [ ] Documentation updated
- [ ] Support channels established

## 🎉 Go Live!

Once all checks are complete:

1. Announce to stakeholders
2. Monitor closely for first 24 hours
3. Gather user feedback
4. Address any issues promptly
5. Celebrate! 🎊

---

**Deployment Guide Version**: 1.0
**Last Updated**: November 9, 2024
