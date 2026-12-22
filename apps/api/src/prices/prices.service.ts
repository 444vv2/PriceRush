import { Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { desc, eq, sql, and, inArray } from 'drizzle-orm';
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

  /** Current price in each store (the latest row per store), cheapest first. */
  async findByProduct(productId: string) {
    // prices keeps the whole history; only the newest row per store is current.
    const latestIds = this.db
      .selectDistinctOn([prices.storeId], { id: prices.id })
      .from(prices)
      .where(eq(prices.productId, productId))
      .orderBy(prices.storeId, desc(prices.collectedAt));

    const rows = await this.db
      .select({ price: prices, store: stores })
      .from(prices)
      .innerJoin(stores, eq(prices.storeId, stores.id))
      .where(inArray(prices.id, latestIds))
      .orderBy(prices.price);

    return rows.map((r) => ({ ...r.price, store: r.store }));
  }

  async findLowestPrice(productId: string) {
    const [lowest] = await this.findByProduct(productId);
    return lowest ?? null;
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
    // A product is on promo when its latest price in this store is a promo one.
    const latestIds = this.db
      .selectDistinctOn([prices.productId], { id: prices.id })
      .from(prices)
      .where(eq(prices.storeId, storeId))
      .orderBy(prices.productId, desc(prices.collectedAt));
    const filter = and(inArray(prices.id, latestIds), eq(prices.isPromo, true));
    // discount_percent is not stored for older rows, so rank by the actual prices.
    const discount = sql`1 - ${prices.price} / nullif(${prices.oldPrice}, 0)`;

    const rows = await this.db
      .select({ price: prices, product: productSelect })
      .from(prices)
      .innerJoin(products, eq(prices.productId, products.id))
      .where(filter)
      .orderBy(sql`${discount} desc nulls last`)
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
