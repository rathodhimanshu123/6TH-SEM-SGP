// Test database connection
import dotenv from 'dotenv';
dotenv.config();

import { connectPostgres } from './src/config/database';

console.log('Testing PostgreSQL connection...\n');

connectPostgres()
    .then(() => {
        console.log('✅ PostgreSQL connection successful!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ PostgreSQL connection failed:', error.message);
        process.exit(1);
    });
