import { Pool, PoolClient, QueryResult } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// PostgreSQL connection pool
export const pool = new Pool({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432'),
    database: process.env.POSTGRES_DB || 'dsa_learning',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD,
    max: parseInt(process.env.POSTGRES_MAX_CONNECTIONS || '20'),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// Test connection and initialize database
export async function connectPostgres(): Promise<void> {
    try {
        const client: PoolClient = await pool.connect();
        const result: QueryResult = await client.query('SELECT NOW()');
        console.log('✅ PostgreSQL connected at:', result.rows[0].now);
        client.release();
    } catch (error) {
        console.error('❌ PostgreSQL connection error:', error);
        throw error;
    }
}

// Helper function to execute queries
export async function query(text: string, params?: any[]): Promise<QueryResult> {
    const start = Date.now();
    try {
        const res: QueryResult = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Executed query', { text: text.substring(0, 50), duration, rows: res.rowCount });
        return res;
    } catch (error) {
        console.error('Query error:', error);
        throw error;
    }
}

// Get a client from the pool for transactions
export async function getClient(): Promise<PoolClient> {
    return await pool.connect();
}

// Close all connections
export async function closePool(): Promise<void> {
    await pool.end();
    console.log('PostgreSQL pool closed');
}
