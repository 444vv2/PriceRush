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

/** The parts of an offer that can change while its price stays the same. */
const offerFields = (msg: RawPriceMessage) => ({
  oldPrice: msg.oldPrice ?? null,
  discountPercent: discountPercent(msg.price, msg.oldPrice),
  bulkPrice: msg.bulkPrice ?? null,
  bulkMinQuantity: msg.bulkMinQuantity ?? null,
  isPromo: Boolean(msg.oldPrice || msg.bulkPrice),
  validUntil: msg.validUntil ?? null,
});

/** Same price again: keep the rest of the offer and the time it was seen current. */
async function refreshOffer(
  productId: string,
  storeId: string,
  msg: RawPriceMessage,
): Promise<void> {
  const latest = db
    .select({ id: prices.id })
    .from(prices)
    .where(and(eq(prices.productId, productId), eq(prices.storeId, storeId)))
    .orderBy(desc(prices.collectedAt))
    .limit(1);

  await db
    .update(prices)
    .set({ ...offerFields(msg), lastSeenAt: new Date(msg.scrapedAt) })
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
      bulkPrice: msg.bulkPrice,
      bulkMinQuantity: msg.bulkMinQuantity,
      changeType,
      validUntil: msg.validUntil,
      seenAt: msg.scrapedAt,
    });

  if (!diff) {
    await refreshOffer(productId, storeId, msg);
    await publishEvent('unchanged');
    return;
  }

  const [insertedPrice] = await db
    .insert(prices)
    .values({
      productId,
      storeId,
      price: msg.price,
      ...offerFields(msg),
      cardRestricted: false,
      collectedAt: new Date(msg.scrapedAt),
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
      bulkPrice: insertedPrice.bulkPrice,
      bulkMinQuantity: insertedPrice.bulkMinQuantity,
      isPromo: insertedPrice.isPromo,
      cardRestricted: insertedPrice.cardRestricted,
      collectedAt: insertedPrice.collectedAt.toISOString(),
      validUntil: insertedPrice.validUntil,
    });
  }

  await publishEvent(diff.changeType);
}
