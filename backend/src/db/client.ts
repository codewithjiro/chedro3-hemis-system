import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
if (!process.env.DATABASE_URL) throw Error('Set DATABASE_URL in backend/.env');
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10000,
});
export const db = drizzle(pool, { schema });
