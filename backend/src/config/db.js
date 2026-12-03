import pg from 'pg';
import { env } from './env.js';

// One shared connection pool for the whole application.
export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  ssl: env.pgSsl ? { rejectUnauthorized: false } : false,
  max: 10,
});

pool.on('error', (err) => console.error('Unexpected PostgreSQL error:', err.message));

export const query = (text, params) => pool.query(text, params);
