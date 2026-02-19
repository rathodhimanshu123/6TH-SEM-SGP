import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

console.log('Testing PostgreSQL connection...');
console.log('Database:', process.env.POSTGRES_DB);
console.log('Host:', process.env.POSTGRES_HOST);
console.log('Port:', process.env.POSTGRES_PORT);
console.log('User:', process.env.POSTGRES_USER);
console.log('Password:', process.env.POSTGRES_PASSWORD ? '***' : 'NOT SET');

const pool = new Pool({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432'),
    database: process.env.POSTGRES_DB || 'sgp_sem_6',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

async function testConnection() {
    try {
        console.log('\nAttempting to connect...');
        const client = await pool.connect();
        console.log('✅ Connected successfully!');

        const result = await client.query('SELECT NOW()');
        console.log('✅ Query executed:', result.rows[0].now);

        // Check if tables exist
        const tables = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);

        console.log('\n📊 Tables found:', tables.rows.length);
        tables.rows.forEach(row => {
            console.log('  -', row.table_name);
        });

        client.release();
        await pool.end();

        console.log('\n✅ All tests passed!');
        process.exit(0);

    } catch (error: any) {
        console.error('\n❌ Connection failed!');
        console.error('Error:', error.message);
        console.error('\nPossible solutions:');
        console.error('1. Make sure PostgreSQL is running');
        console.error('2. Check database "sgp_sem_6" exists');
        console.error('3. Verify password in .env file');
        console.error('4. Check PostgreSQL is listening on port 5432');

        await pool.end();
        process.exit(1);
    }
}

testConnection();
