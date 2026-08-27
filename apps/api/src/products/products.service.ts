import { Inject, Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '../../../../packages/shared-types/schema';
import { products } from '../../../../packages/shared-types/schema';

export const productSelect = {
  id: products.id,
  name: products.canonicalName,
  brand: products.brand,
  category: products.category,
  imageUrl: products.imageUrl,
  barcode: products.barcode,
};

@Injectable()
export class ProductsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  findAll(limit = 50) {
    return this.db.select(productSelect).from(products).limit(limit);
  }

  search(query: string, limit = 20) {
    return this.db
      .select(productSelect)
      .from(products)
      .where(sql`${products.canonicalName} % ${query}`)
      .orderBy(sql`similarity(${products.canonicalName}, ${query}) desc`)
      .limit(limit);
  }

  async findOne(id: string) {
    const [product] = await this.db
      .select(productSelect)
      .from(products)
      .where(eq(products.id, id));
    return product ?? null;
  }
}
