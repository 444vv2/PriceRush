import { eq } from 'drizzle-orm';
import { prices, stores } from '@pricerush/shared-types';
import type { RawPriceMessage } from '@pricerush/shared-types';
import { db } from './db';
import { upsertProduct } from './matching/product-matcher';
import { detectPriceDiff } from './pricing/price-diff-detector';
import { publishPriceEvent } from './kafka/producer';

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

export async function processRawPrice(msg: RawPriceMessage): Promise<void> {
  const storeId = await resolveStoreId(msg);
  const { productId } = await upsertProduct(msg);

  const diff = await detectPriceDiff(productId, storeId, msg.price);

  if (!diff) {
    return;
  }

  await db.insert(prices).values({
    productId,
    storeId,
    price: msg.price,
    oldPrice: msg.oldPrice ?? null,
    isPromo: Boolean(msg.oldPrice),
    cardRestricted: false,
    collectedAt: new Date(msg.scrapedAt),
  });

  await publishPriceEvent({
    productId,
    storeId,
    price: msg.price,
    oldPrice: msg.oldPrice,
    changeType: diff.changeType,
  });
}
