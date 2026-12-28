import { and, desc, eq } from 'drizzle-orm';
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
const offerFields = (msg: RawPriceMessage) => {
  // Some shops cross out a price below the current one: that is no discount.
  const oldPrice =
    msg.oldPrice && Number(msg.oldPrice) > Number(msg.price) ? msg.oldPrice : null;
  return {
    oldPrice,
    discountPercent: discountPercent(msg.price, msg.oldPrice),
    bulkPrice: msg.bulkPrice ?? null,
    bulkMinQuantity: msg.bulkMinQuantity ?? null,
    isPromo: Boolean(oldPrice || msg.bulkPrice),
    validUntil: msg.validUntil ?? null,
  };
};

type PriceRow = typeof prices.$inferSelect;

/** Tells open pages about the offer and drops the cached promo list. */
const publishRow = (row: PriceRow) =>
  publishPriceUpdate({
    id: row.id,
    productId: row.productId,
    storeId: row.storeId,
    price: row.price,
    oldPrice: row.oldPrice,
    discountPercent: row.discountPercent,
    bulkPrice: row.bulkPrice,
    bulkMinQuantity: row.bulkMinQuantity,
    isPromo: row.isPromo,
    cardRestricted: row.cardRestricted,
    collectedAt: row.collectedAt.toISOString(),
    validUntil: row.validUntil,
  });

/** Same price again: keep the rest of the offer and the time it was seen current. */
async function refreshOffer(
  productId: string,
  storeId: string,
  msg: RawPriceMessage,
): Promise<void> {
  const [previous] = await db
    .select()
    .from(prices)
    .where(and(eq(prices.productId, productId), eq(prices.storeId, storeId)))
    .orderBy(desc(prices.collectedAt))
    .limit(1);

  const offer = offerFields(msg);
  const [current] = await db
    .update(prices)
    .set({ ...offer, lastSeenAt: new Date(msg.scrapedAt) })
    .where(eq(prices.id, previous.id))
    .returning();

  const keys = Object.keys(offer) as (keyof typeof offer)[];
  if (keys.some((key) => previous[key] !== current[key])) await publishRow(current);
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
      oldPrice: offerFields(msg).oldPrice ?? undefined,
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

  if (insertedPrice) await publishRow(insertedPrice);

  await publishEvent(diff.changeType);
}
