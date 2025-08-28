# Firebase to Supabase Migration Guide

## What Changed

### Dependencies
- ❌ Removed: `firebase-admin`
- ✅ Added: `@supabase/supabase-js`, `@types/node`

### Database Configuration
- **Before**: `src/database/firebase.ts` with Firebase Admin SDK
- **After**: `src/database/supabase.ts` with Supabase client

### Environment Variables
Replace your Firebase environment variables with:

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Date Handling
- **Before**: Firebase Timestamps (`{ seconds, nanoseconds }`)
- **After**: ISO 8601 strings (`2024-01-01T00:00:00.000Z`)

### Database Operations

#### Before (Firestore)
```typescript
import { firestore } from '@/database/firebase';

// Get document
const doc = await firestore.collection('users').doc(id).get();
const data = doc.data();

// Create document
await firestore.collection('users').add(userData);

// Update document
await firestore.collection('users').doc(id).update(userData);
```

#### After (Supabase)
```typescript
import { supabase, BaseService } from '@/database';

// Using BaseService (recommended)
const userService = new BaseService('users');
const user = await userService.findById(id);
await userService.create(userData);
await userService.update(id, userData);

// Direct Supabase client
const { data } = await supabase.from('users').select('*').eq('id', id).single();
await supabase.from('users').insert(userData);
await supabase.from('users').update(userData).eq('id', id);
```

## Setup Steps

1. **Create Supabase Project**: Go to [supabase.com](https://supabase.com) and create a new project

2. **Get API Keys**: 
   - Go to Settings > API
   - Copy your Project URL and API keys

3. **Update Environment Variables**: 
   - Copy `.env.example` to `.env`
   - Fill in your Supabase credentials

4. **Create Tables**: 
   - Use Supabase Dashboard or SQL Editor to create your tables
   - Enable Row Level Security (RLS) if needed

5. **Update Import Statements**: 
   - Replace `import { firestore } from '@/database/firebase'`
   - With `import { supabase } from '@/database'`

## Benefits of Supabase

- ✅ Real-time subscriptions out of the box
- ✅ Built-in authentication
- ✅ Auto-generated REST and GraphQL APIs
- ✅ Row Level Security (RLS)
- ✅ PostgreSQL with full SQL support
- ✅ Better TypeScript support
- ✅ Simpler deployment and scaling

## Migration Checklist

- [x] Install Supabase dependencies
- [x] Remove Firebase dependencies
- [x] Update database configuration
- [x] Create BaseService for common operations
- [x] Update date utilities
- [x] Create environment variable template
- [ ] Create Supabase tables matching your data structure
- [ ] Update all database queries in your codebase
- [ ] Test all database operations
- [ ] Update authentication if using Firebase Auth