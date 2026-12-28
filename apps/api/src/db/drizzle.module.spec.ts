import { EventEmitter } from 'events';
import { Test } from '@nestjs/testing';
import type { Pool } from 'pg';
import { DRIZZLE, DrizzleModule } from './drizzle.module';

describe('DrizzleModule', () => {
  it('survives a connection lost while a transaction holds it', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation();
    const module = await Test.createTestingModule({ imports: [DrizzleModule] }).compile();
    const pool = module.get<{ $client: Pool }>(DRIZZLE).$client;
    const client = new EventEmitter();
    pool.emit('connect', client as never);

    // An "error" event without a listener is thrown and ends the process.
    expect(() => client.emit('error', new Error('Connection terminated'))).not.toThrow();
    expect(log).toHaveBeenCalledWith('[Postgres client]', 'Connection terminated');
    log.mockRestore();
  });
});
