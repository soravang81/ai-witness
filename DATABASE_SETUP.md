# Database Setup Guide for AI Witness

## Overview

This project uses Supabase as the primary database for storing recording metadata and blockchain transaction information. The database setup includes both a Supabase configuration and a Prisma schema for type safety.

## Database Schema

### Supabase Setup (Primary)
The main database uses Supabase with the following table structure:

```sql
CREATE TABLE recordings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  download_url TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  file_size BIGINT,
  metadata JSONB,
  duration BIGINT,
  activities JSONB,
  ai_insights JSONB,
  legal_compliance JSONB,
  size BIGINT,
  format TEXT,
  quality TEXT,
  blockchain_hash TEXT
);
```

### Prisma Schema (Type Safety)
The Prisma schema provides TypeScript types and is used for API routes:

```prisma
model Recording {
  id                String   @id @default(cuid())
  sessionId         String   @unique
  userId            String
  title             String?
  duration          Int
  fileSize          Int
  format            String   @default("webm")
  quality           String   @default("HD 1080p")
  status            RecordingStatus @default(PROCESSING)
  videoUrl          String?
  thumbnailUrl      String?
  blockchainHash    String   @unique
  ethereumTxHash    String?
  ipfsHash          String?
  recordingStarted  DateTime
  recordingEnded    DateTime
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

## Setup Instructions

### 1. Initial Supabase Setup

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run the contents of `supabase-setup.sql`

### 2. Fix Missing Columns (If Needed)

If you encounter the "Could not find the 'updated_at' column" error:

1. Go to your Supabase SQL Editor
2. Run the contents of `supabase-fix-migration.sql`
3. This will add any missing columns and create triggers

### 3. Environment Configuration

Create a `.env.local` file with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

### 4. Prisma Setup (Optional)

If you want to use Prisma for type safety:

```bash
npm install prisma @prisma/client
npx prisma generate
npx prisma db push
```

## Common Issues and Solutions

### Issue: "Could not find the 'updated_at' column"

**Cause**: The `updated_at` column is missing from the recordings table.

**Solution**: 
1. Run the `supabase-fix-migration.sql` script in your Supabase SQL Editor
2. The code has been updated to handle this gracefully with a fallback approach

### Issue: Database Schema Mismatch

**Cause**: The Supabase and Prisma schemas use different column naming conventions.

**Solution**: 
- Supabase uses snake_case (`updated_at`, `session_id`)
- Prisma uses camelCase (`updatedAt`, `sessionId`)
- The application code handles both conventions

## Storage Bucket Setup

The application also requires a Supabase storage bucket:

1. Go to Storage in your Supabase dashboard
2. Create a bucket named `recordings`
3. Set it to public
4. The setup script will create appropriate policies

## Row Level Security (RLS)

For development, the setup script creates permissive policies. For production:

1. Review and modify the RLS policies in `supabase-setup.sql`
2. Implement proper authentication
3. Restrict access based on user roles

## Monitoring and Maintenance

### Check Database Health

Run this query to verify your table structure:

```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'recordings' 
ORDER BY ordinal_position;
```

### Backup Strategy

1. Enable point-in-time recovery in Supabase
2. Set up automated backups
3. Test restore procedures regularly

## Troubleshooting

### Recording Upload Fails

1. Check Supabase storage bucket permissions
2. Verify RLS policies
3. Check file size limits
4. Review network connectivity

### Blockchain Hash Update Fails

1. Verify the `updated_at` column exists
2. Check RLS policies for UPDATE operations
3. Ensure the session_id exists in the database

### Performance Issues

1. Add indexes for frequently queried columns
2. Monitor query performance
3. Consider pagination for large datasets
4. Optimize JSONB queries 