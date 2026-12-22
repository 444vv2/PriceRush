import { Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { desc, eq, sql, and } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import { REDIS_CLIENT } from '../redis/redis.constants';
import * as schema from '@pricerush/shared-types';
import { prices, stores, products } from '@pricerush/shared-types';
import { productSelect } from '../products/products.service';

@Injectable()
export class PricesService {
  private readonly logger = new Logger(PricesService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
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
    const cacheKey = `cache:top-discounts:${storeId}`;
    if (page === 1) {
      try {
        const cached = await this.redis.get(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.items = parsed.items.map((item: any) => ({
            ...item,
            collectedAt: new Date(item.collectedAt),
          }));
          return parsed;
        }
      } catch (err) {
        this.logger.warn(`Redis get cache error: ${err}`);
      }
    }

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

    const result = { items, total: count };

    if (page === 1) {
      try {
        await this.redis.set(cacheKey, JSON.stringify(result), 'EX', 900);
      } catch (err) {
        this.logger.warn(`Redis set cache error: ${err}`);
      }
    }

    return result;
  }
}
