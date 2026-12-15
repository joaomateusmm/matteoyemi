import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });

export async function ensureTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS matteo_records (
      pk TEXT PRIMARY KEY,
      collection TEXT NOT NULL,
      id TEXT NOT NULL,
      data JSONB NOT NULL,
      updated_at BIGINT NOT NULL
    )
  `);
}
