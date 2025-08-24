# 🚀 Quick Setup Guide - Fix CORS Issues

## The Problem
You're seeing CORS errors because your Supabase project isn't properly configured. The error shows:
```
Access to fetch at 'https://clolhskgoeizgvzqpcni.supabase.co/rest/v1/recordings' 
from origin 'http://localhost:3000' has been blocked by CORS policy
```

## Solution Steps

### 1. Create/Configure Supabase Project

**Option A: Use the Setup Script (Recommended)**
```bash
cd ai-witness
node setup-supabase.js
```

**Option B: Manual Setup**

1. **Go to [Supabase](https://supabase.com/)**
   - Sign up or log in
   - Create a new project
   - Wait for it to be ready

2. **Get Your Credentials**
   - Go to Settings > API
   - Copy the Project URL and anon/public key

3. **Create `.env.local` file**
   ```bash
   # Create the file manually
   touch .env.local
   ```

   Add this content:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here
   ```

### 2. Set Up Database

1. **Go to SQL Editor** in your Supabase dashboard
2. **Copy and paste** the contents of `supabase-setup.sql`
3. **Run the script** to create tables and storage

### 3. Set Up Storage

1. **Go to Storage** in your Supabase dashboard
2. **Create a bucket** called `recordings`
3. **Set it to public**
4. **The setup script will create policies**

### 4. Restart Your App

```bash
# Stop the current server (Ctrl+C)
# Then restart
npm run dev
```

## Verification

After setup, you should see:
- ✅ No CORS errors in console
- ✅ "📋 Loaded recordings from database: X" (where X is a number)
- ✅ Wallet connection working
- ✅ Recording functionality available

## Troubleshooting

### Still Getting CORS Errors?

1. **Check your `.env.local` file exists**
2. **Verify credentials are correct**
3. **Make sure you restarted the dev server**
4. **Check Supabase project is active**

### Database Connection Issues?

1. **Run the setup script in Supabase SQL Editor**
2. **Check the `recordings` table exists**
3. **Verify storage bucket is created**

### Need Help?

- Check `DATABASE_SETUP.md` for detailed instructions
- Look at `supabase-setup.sql` for database schema
- Review the console logs for specific error messages

## Quick Test

After setup, try:
1. Connect your wallet
2. Start a recording
3. Check if it uploads to Supabase

If everything works, you're all set! 🎉 