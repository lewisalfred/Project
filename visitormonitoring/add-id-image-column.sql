-- Add id_image column to visitorsdata table if it doesn't exist
ALTER TABLE visitorsdata ADD COLUMN IF NOT EXISTS id_image TEXT;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'visitorsdata' AND column_name = 'id_image';
