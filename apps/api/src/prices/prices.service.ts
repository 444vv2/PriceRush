import { Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNotNull,
  lte,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import { REDIS_CLIENT } from '../redis/redis.constants';
import * as schema from '@pricerush/shared-types';
import { prices, stores, products, PRODUCT_TYPES } from '@pricerush/shared-types';
import {
  StoreDiscountSort,
  StoreDiscountsFilter,
} from './models/store-discounts-filter.input';
import { isCurrentOffer, secondsToKyivMidnight, UNDATED_OFFER_DAYS } from './is-current-offer';
import { productSelect, searchWords } from '../products/products.service';

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const DISCOUNTS_CACHE_SECONDS = 15 * 60;
const CALENDAR_CACHE_SECONDS = 5 * 60;
const ENDING_SOON_DAYS = 3;

/** The promo price itself: for some offers it takes several pieces to get it. */
const promoPrice = sql`coalesce(${prices.bulkPrice}, ${prices.price})`;
// discount_percent is not stored for older rows, so rank by the actual prices.
const discount = sql`(1 - ${promoPrice} / nullif(coalesce(${prices.oldPrice}, ${prices.price}), 0))`;

// One collection may save two prices of a product at the same time. The id settles
// which is current, the same way in the normalizer (NEWEST_FIRST).
const newestFirst = [desc(prices.collectedAt), desc(prices.id)];

const todayInKyiv = sql`(now() at time zone 'Europe/Kyiv')::date`;

/** % and _ match themselves; any apostrophe matches any other ("м'ясо", "м’ясо"). */
const likePattern = (text: string) =>
  text.replace(/[\\%_]/g, (c) => `\\${c}`).replace(/['’‘ʼ`´]/g, '_');

const isDefaultFilter = (f: StoreDiscountsFilter) =>
  !f.search?.trim() &&
  !f.types?.length &&
  !f.brands?.length &&
  f.minPrice == null &&
  f.maxPrice == null &&
  !f.minDiscount &&
  !f.endingSoon &&
  (f.sort ?? StoreDiscountSort.DISCOUNT) === StoreDiscountSort.DISCOUNT;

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
      .orderBy(prices.storeId, ...newestFirst);

    const rows = await this.db
      .select({ price: prices, store: stores, product: productSelect })
      .from(prices)
      .innerJoin(products, eq(prices.productId, products.id))
      .innerJoin(stores, eq(prices.storeId, stores.id))
      .where(inArray(prices.id, latestIds))
      .orderBy(prices.price);

    // After a promo ends the real price is unknown until the next collection.
    return rows
      .filter((r) => !r.price.isPromo || isCurrentOffer(r.price))
      .map((r) => ({ ...r.price, store: r.store, product: r.product }));
  }

  async findLowestPrice(productId: string) {
    const [lowest] = await this.findByProduct(productId);
    return lowest ?? null;
  }

  /** Latest price row per product and store (all stores by default): the current offers. */
  private latestIds(storeId?: string) {
    return this.db
      .selectDistinctOn([prices.storeId, prices.productId], { id: prices.id })
      .from(prices)
      .where(storeId ? eq(prices.storeId, storeId) : undefined)
      .orderBy(prices.storeId, prices.productId, ...newestFirst);
  }

  /** Promos that are still on, in one store or in all: isCurrentOffer() in SQL. */
  private currentPromos(storeId?: string) {
    return and(
      inArray(prices.id, this.latestIds(storeId)),
      eq(prices.isPromo, true),
      sql`case when ${prices.validUntil} is not null
        then ${prices.validUntil} >= ${todayInKyiv}
        else coalesce(${prices.lastSeenAt}, ${prices.collectedAt}) >
          (now() at time zone 'utc') - make_interval(days => ${UNDATED_OFFER_DAYS}::int)
        end`,
    );
  }

  /** Dates come back from the cache as strings. Nothing outlives the day: promos end with it. */
  private async cached<T>(
    key: string,
    seconds: number,
    load: () => Promise<T>,
  ): Promise<T> {
    try {
      const hit = await this.redis.get(key);
      if (hit) return JSON.parse(hit) as T;
    } catch (err) {
      this.logger.warn(`Redis get cache error: ${err}`);
    }
    const ttl = Math.min(seconds, secondsToKyivMidnight());
    const value = await load();
    try {
      await this.redis.set(key, JSON.stringify(value), 'EX', ttl);
    } catch (err) {
      this.logger.warn(`Redis set cache error: ${err}`);
    }
    return value;
  }

  async findDiscountsByStore(
    storeId: string,
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
    filter: StoreDiscountsFilter = {},
  ) {
    const load = () => this.loadDiscounts(storeId, page, limit, filter);
    // Only the default first page is cached; filtered queries vary too much.
    if (page !== 1 || limit !== DEFAULT_PAGE_SIZE || !isDefaultFilter(filter)) {
      return load();
    }
    const { items, total } = await this.cached(
      `cache:top-discounts:${storeId}`,
      DISCOUNTS_CACHE_SECONDS,
      load,
    );
    return {
      items: items.map((item) => ({
        ...item,
        collectedAt: new Date(item.collectedAt),
      })),
      total,
    };
  }

  private async loadDiscounts(
    storeId: string,
    page: number,
    limit: number,
    filter: StoreDiscountsFilter,
  ) {
    const conditions: (SQL | undefined)[] = [this.currentPromos(storeId)];

    for (const word of searchWords(filter.search ?? '')) {
      conditions.push(ilike(products.canonicalName, `%${likePattern(word)}%`));
    }
    const types = (filter.types ?? []).filter((t) =>
      (PRODUCT_TYPES as readonly string[]).includes(t),
    );
    if (types.length) conditions.push(inArray(products.type, types));
    const brands = (filter.brands ?? []).map((b) => b.toLowerCase());
    if (brands.length) conditions.push(inArray(sql`lower(${products.brand})`, brands));
    if (filter.minPrice != null) conditions.push(gte(promoPrice, String(filter.minPrice)));
    if (filter.maxPrice != null) conditions.push(lte(promoPrice, String(filter.maxPrice)));
    if (filter.minDiscount) {
      // Rounded like the label on the site: an offer shown as 30% is "from 30%".
      conditions.push(sql`round(${discount} * 100) >= ${Math.min(Math.max(filter.minDiscount, 0), 100)}`);
    }
    if (filter.endingSoon) {
      conditions.push(
        sql`${prices.validUntil} between ${todayInKyiv} and ${todayInKyiv} + ${ENDING_SOON_DAYS}::int`,
      );
    }
    const where = and(...conditions);

    const orderBy = {
      [StoreDiscountSort.DISCOUNT]: [sql`${discount} desc nulls last`],
      [StoreDiscountSort.PRICE_ASC]: [asc(promoPrice)],
      [StoreDiscountSort.PRICE_DESC]: [desc(promoPrice)],
      [StoreDiscountSort.NAME]: [asc(products.canonicalName)],
    }[filter.sort ?? StoreDiscountSort.DISCOUNT];

    const safeLimit = Math.min(Math.max(limit, 1), MAX_PAGE_SIZE);
    const rows = await this.db
      .select({ price: prices, product: productSelect, store: stores })
      .from(prices)
      .innerJoin(products, eq(prices.productId, products.id))
      .innerJoin(stores, eq(prices.storeId, stores.id))
      .where(where)
      .orderBy(...orderBy, asc(prices.id))
      .limit(safeLimit)
      .offset((Math.max(page, 1) - 1) * safeLimit);

    const items = rows.map((r) => ({
      ...r.price,
      product: r.product,
      store: r.store,
    }));

    const [{ count }] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(prices)
      .innerJoin(products, eq(prices.productId, products.id))
      .where(where);

    return { items, total: count };
  }

  /** Current promos counted by store and by the day they end. */
  findPromoCalendar() {
    // Read by every guest on the login page and counted over all prices.
    return this.cached('cache:promo-calendar', CALENDAR_CACHE_SECONDS, async () =>
      this.db
        .select({
          storeId: prices.storeId,
          date: prices.validUntil,
          count: sql<number>`count(*)::int`,
        })
        .from(prices)
        .where(this.currentPromos())
        .groupBy(prices.storeId, prices.validUntil)
        .orderBy(asc(prices.validUntil)),
    );
  }

  /** Promos whose last day is `date`, the biggest discount first. */
  async findPromosEndingOn(date: string, storeIds?: string[], page = 1, limit = 20) {
    const where = and(
      this.currentPromos(),
      eq(prices.validUntil, date),
      storeIds && inArray(prices.storeId, storeIds),
    );
    const safeLimit = Math.min(Math.max(limit, 1), MAX_PAGE_SIZE);

    const [rows, [{ count }]] = await Promise.all([
      this.db
        .select({ price: prices, product: productSelect, store: stores })
        .from(prices)
        .innerJoin(products, eq(prices.productId, products.id))
        .innerJoin(stores, eq(prices.storeId, stores.id))
        .where(where)
        .orderBy(sql`${discount} desc nulls last`, asc(prices.id))
        .limit(safeLimit)
        .offset((Math.max(page, 1) - 1) * safeLimit),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(prices)
        .where(where),
    ]);

    return {
      items: rows.map((r) => ({ ...r.price, product: r.product, store: r.store })),
      total: count,
    };
  }

  /** Types, brands and the price range of the store's current promos. */
  async findStoreFacets(storeId: string) {
    const where = this.currentPromos(storeId);
    const count = sql<number>`count(*)::int`;

    const [types, brands, [range]] = await Promise.all([
      this.db
        .select({ value: products.type, count })
        .from(prices)
        .innerJoin(products, eq(prices.productId, products.id))
        .where(where)
        .groupBy(products.type)
        .orderBy(desc(count)),
      this.db
        .select({ value: sql<string>`min(${products.brand})`, count })
        .from(prices)
        .innerJoin(products, eq(prices.productId, products.id))
        .where(and(where, isNotNull(products.brand)))
        .groupBy(sql`lower(${products.brand})`)
        .orderBy(desc(count)),
      this.db
        .select({
          minPrice: sql<string | null>`min(${promoPrice})`,
          maxPrice: sql<string | null>`max(${promoPrice})`,
        })
        .from(prices)
        .where(where),
    ]);

    return { types, brands, minPrice: range.minPrice, maxPrice: range.maxPrice };
  }
}
