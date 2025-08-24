-- Supabase Setup Script for AI Witness
-- Run this in your Supabase SQL Editor

-- 1. Create the recordings table
CREATE TABLE IF NOT EXISTS recordings (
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

-- 2. Enable RLS on the table
ALTER TABLE recordings ENABLE ROW LEVEL SECURITY;

-- 3. Create policy to allow all operations (for development)
-- WARNING: This allows anyone to read/write. For production, implement proper authentication.
CREATE POLICY "Allow all operations on recordings" ON recordings
  FOR ALL USING (true) WITH CHECK (true);

-- 4. Create storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('recordings', 'recordings', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Enable RLS on storage bucket
UPDATE storage.buckets SET public = true WHERE id = 'recordings';

-- 6. Create storage policies for the recordings bucket
-- Allow anyone to upload files
CREATE POLICY "Allow public uploads to recordings bucket" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'recordings');

-- Allow anyone to read files
CREATE POLICY "Allow public reads from recordings bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'recordings');

-- Allow anyone to update files
CREATE POLICY "Allow public updates to recordings bucket" ON storage.objects
  FOR UPDATE USING (bucket_id = 'recordings');

-- Allow anyone to delete files
CREATE POLICY "Allow public deletes from recordings bucket" ON storage.objects
  FOR DELETE USING (bucket_id = 'recordings');

-- 7. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recordings_session_id ON recordings(session_id);
CREATE INDEX IF NOT EXISTS idx_recordings_uploaded_at ON recordings(uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_recordings_blockchain_hash ON recordings(blockchain_hash);

-- 8. Grant necessary permissions
GRANT ALL ON recordings TO anon;
GRANT ALL ON recordings TO authenticated;
GRANT ALL ON recordings TO service_role; 