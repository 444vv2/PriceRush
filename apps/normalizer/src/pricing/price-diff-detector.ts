import { and, desc, eq } from 'drizzle-orm';
import { prices } from '@pricerush/shared-types';
import type { PriceChangeType } from '@pricerush/shared-types';
import { db } from './../db';

/** Two prices saved at the same time are told apart by id, as in the api. */
export const NEWEST_FIRST = [desc(prices.collectedAt), desc(prices.id)];

export interface PriceDiffResult {
  changeType: PriceChangeType;
}

export async function detectPriceDiff(
  productId: string,
  storeId: string,
  newPrice: string,
): Promise<PriceDiffResult | null> {
  const [previous] = await db
    .select({ price: prices.price, isPromo: prices.isPromo })
    .from(prices)
    .where(and(eq(prices.productId, productId), eq(prices.storeId, storeId)))
    .orderBy(...NEWEST_FIRST)
    .limit(1);

  if (!previous) {
    return { changeType: 'updated' };
  }

  const prevPrice = Number(previous.price);
  const nextPrice = Number(newPrice);

  if (prevPrice === nextPrice) {
    return null;
  }

  if (nextPrice < prevPrice) {
    return { changeType: 'dropped' };
  }

  return { changeType: previous.isPromo ? 'restored' : 'updated' };
}
