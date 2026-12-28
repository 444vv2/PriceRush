import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@pricerush/shared-types';

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// Without a listener a dropped idle connection would end the process.
pool.on('error', (err: Error) => console.error('[Postgres pool]', err.message));
export const db = drizzle(pool, { schema });
