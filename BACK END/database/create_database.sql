-- ============================================================================
-- DATABASE SETUP FOR SGP 6TH SEM PROJECT
-- ============================================================================

-- Create database (run this as postgres superuser)
CREATE DATABASE sgp_sem_6
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'English_United States.1252'
    LC_CTYPE = 'English_United States.1252'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

COMMENT ON DATABASE sgp_sem_6 IS 'AI-Powered DSA Learning System Database';

-- Connect to the new database
\c sgp_sem_6

-- ============================================================================
-- Now run the complete schema from schema.sql
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Continue with all tables from schema.sql...
-- (The schema.sql file will be loaded after this)
