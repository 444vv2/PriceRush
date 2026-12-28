import { Global, Module } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@pricerush/shared-types';
import process from 'process';

export const DRIZZLE = Symbol('DRIZZLE_CONNECTION');

@Global()
@Module({
  providers: [
    {
      provide: DRIZZLE,
      useFactory: () => {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        // Without a listener a dropped idle connection would end the process.
        pool.on('error', (err: Error) => console.error('[Postgres pool]', err.message));
        // The pool stops listening while a transaction holds the connection.
        pool.on('connect', (client) =>
          client.on('error', (err) => console.error('[Postgres client]', err.message)),
        );
        return drizzle(pool, { schema });
      },
    },
  ],
  exports: [DRIZZLE],
})
export class DrizzleModule {}
