-- Fix: Add missing last_login column to users table

ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;
