-- Create database (run this if database doesn't exist)
-- In psql or pgAdmin, run:

CREATE DATABASE dsa_learning
    WITH 
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8';

-- Or simply: CREATE DATABASE dsa_learning;

-- Then connect to the database and Prisma will create the tables
