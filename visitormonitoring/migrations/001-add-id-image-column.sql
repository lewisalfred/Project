-- Add id_image column to visitorsdata table for storing image filenames
-- Run this in Supabase SQL Editor AFTER creating the main schema

ALTER TABLE visitorsdata ADD COLUMN IF NOT EXISTS id_image TEXT;

-- Migration Notes:
-- - id_image stores ONLY the filename of the image (e.g., 'VIS-20251129-0001.jpg')
-- - Actual image files are stored in Supabase Storage bucket 'visitor-ids'
-- - To retrieve image: supabase.storage.from('visitor-ids').getPublicUrl(id_image)
-- - Images are uploaded as binary files (JPEG), not as base64 or hex-encoded TEXT
-- - No indexes on id_image as it's a reference field with low query frequency
