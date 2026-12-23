import { and, desc, eq, sql } from 'drizzle-orm';
import { prices, stores } from '@pricerush/shared-types';
import type { PriceChangeType, RawPriceMessage } from '@pricerush/shared-types';
import { db } from './db';
import { upsertProduct } from './matching/product-matcher';
import { detectPriceDiff } from './pricing/price-diff-detector';
import { discountPercent } from './pricing/discount-percent';
import { publishPriceEvent } from './kafka/producer';
import { publishPriceUpdate } from './redis/publisher';

async function resolveStoreId(msg: RawPriceMessage): Promise<string> {
  const [store] = await db
    .select({ id: stores.id })
    .from(stores)
    .where(eq(stores.chain, msg.storeChain));

  if (!store) {
    throw new Error(
      `Store with chain=${msg.storeChain} not found — run db:seed`,
    );
  }

  return store.id;
}

async function refreshValidUntil(
  productId: string,
  storeId: string,
  validUntil: string,
): Promise<void> {
  const latest = db
    .select({ id: prices.id })
    .from(prices)
    .where(and(eq(prices.productId, productId), eq(prices.storeId, storeId)))
    .orderBy(desc(prices.collectedAt))
    .limit(1);

  await db
    .update(prices)
    .set({ validUntil })
    .where(eq(prices.id, sql`(${latest})`));
}

export async function processRawPrice(msg: RawPriceMessage): Promise<void> {
  const storeId = await resolveStoreId(msg);
  const { productId } = await upsertProduct(msg);

  const diff = await detectPriceDiff(productId, storeId, msg.price);
  // Unchanged prices are published too: a promo may be back at the same price.
  const publishEvent = (changeType: PriceChangeType) =>
    publishPriceEvent({
      productId,
      storeId,
      price: msg.price,
      oldPrice: msg.oldPrice,
      changeType,
      validUntil: msg.validUntil,
    });

  if (!diff) {
    // Same price, but the promo may have been extended: keep its end date current.
    if (msg.validUntil) await refreshValidUntil(productId, storeId, msg.validUntil);
    await publishEvent('unchanged');
    return;
  }

  const [insertedPrice] = await db
    .insert(prices)
    .values({
      productId,
      storeId,
      price: msg.price,
      oldPrice: msg.oldPrice ?? null,
      discountPercent: discountPercent(msg.price, msg.oldPrice),
      isPromo: Boolean(msg.oldPrice),
      cardRestricted: false,
      collectedAt: new Date(msg.scrapedAt),
      validUntil: msg.validUntil ?? null,
    })
    .returning();

  if (insertedPrice) {
    await publishPriceUpdate({
      id: insertedPrice.id,
      productId,
      storeId,
      price: insertedPrice.price,
      oldPrice: insertedPrice.oldPrice,
      discountPercent: insertedPrice.discountPercent,
      isPromo: insertedPrice.isPromo,
      cardRestricted: insertedPrice.cardRestricted,
      collectedAt: insertedPrice.collectedAt.toISOString(),
      validUntil: insertedPrice.validUntil,
    });
  }

  await publishEvent(diff.changeType);
}
