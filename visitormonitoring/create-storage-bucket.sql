-- Create Supabase Storage Bucket for Visitor ID Images
-- Run this in the Supabase SQL Editor

-- Create the bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('visitor-ids', 'visitor-ids', true)
ON CONFLICT (id) DO NOTHING;

-- Set up Row Level Security (RLS) policies
-- Allow public reads
CREATE POLICY "Public read access to visitor-ids"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'visitor-ids');

-- Allow anyone (authenticated or anonymous) to upload
CREATE POLICY "Anyone can upload to visitor-ids"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'visitor-ids');

-- Allow anyone to update files
CREATE POLICY "Anyone can update visitor-ids"
  ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'visitor-ids');

-- Allow anyone to delete files
CREATE POLICY "Anyone can delete from visitor-ids"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'visitor-ids');
