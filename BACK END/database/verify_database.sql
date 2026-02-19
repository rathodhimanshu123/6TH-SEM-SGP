-- Quick verification script for sgp_sem_6 database
-- Run this in pgAdmin Query Tool to verify your setup

-- 1. Check if we're connected to the right database
SELECT current_database();

-- 2. List all tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- 3. Check if users table exists and is empty
SELECT COUNT(*) as user_count FROM users;

-- 4. Check if learning_preferences table exists
SELECT COUNT(*) as preferences_count FROM learning_preferences;

-- 5. Check if dsa_topics table has sample data
SELECT topic_id, topic_name, difficulty_level 
FROM dsa_topics 
ORDER BY topic_id 
LIMIT 5;

-- Expected Results:
-- - current_database should be: sgp_sem_6
-- - Should see 12 tables
-- - user_count should be 0 (no users yet)
-- - Should see 10 DSA topics

-- If you don't see 12 tables, you need to load the schema:
-- 1. Click "Open File" in Query Tool
-- 2. Select: d:\SGP 6TH SEM PROJECT\BACK END\database\schema.sql
-- 3. Click Execute (F5)
