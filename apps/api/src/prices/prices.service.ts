import { Inject, Injectable } from '@nestjs/common';
import { desc, eq, sql, and } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '../../../../packages/shared-types/schema';
import {
  prices,
  stores,
  products,
} from '../../../../packages/shared-types/schema';
import { productSelect } from '../products/products.service';

@Injectable()
export class PricesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findByProduct(productId: string) {
    const rows = await this.db
      .select({ price: prices, store: stores })
      .from(prices)
      .innerJoin(stores, eq(prices.storeId, stores.id))
      .where(eq(prices.productId, productId))
      .orderBy(prices.price);

    return rows.map((r) => ({ ...r.price, store: r.store }));
  }

  async findLowestPrice(productId: string) {
    const rows = await this.db
      .select({ price: prices, store: stores })
      .from(prices)
      .innerJoin(stores, eq(prices.storeId, stores.id))
      .where(eq(prices.productId, productId))
      .orderBy(prices.price)
      .limit(1);

    return rows[0] ? { ...rows[0].price, store: rows[0].store } : null;
  }

  async findDiscountsByStore(storeId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const filter = and(eq(prices.storeId, storeId), eq(prices.isPromo, true));

    const rows = await this.db
      .select({ price: prices, product: productSelect })
      .from(prices)
      .innerJoin(products, eq(prices.productId, products.id))
      .where(filter)
      .orderBy(desc(prices.discountPercent))
      .limit(limit)
      .offset(offset);

    const items = rows.map((r) => ({ ...r.price, product: r.product }));

    const [{ count }] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(prices)
      .where(filter);

    return { items, total: count };
  }
}
