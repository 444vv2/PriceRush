import { Inject, Injectable } from '@nestjs/common';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '../../../../packages/shared-types/schema';
import { stores } from '../../../../packages/shared-types/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class StoresService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  findAll() {
    return this.db.select().from(stores);
  }

  async findOne(id: string) {
    const [store] = await this.db
      .select()
      .from(stores)
      .where(eq(stores.id, id));
    return store ?? null;
  }
}
