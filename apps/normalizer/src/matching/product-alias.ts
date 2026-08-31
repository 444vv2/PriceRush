import { and, eq } from 'drizzle-orm';
import { productAliases } from '@pricerush/shared-types';
import { db } from './../db';

export async function findProductIdByAlias(
  rawName: string,
  storeChain: string,
): Promise<string | null> {
  const [match] = await db
    .select({ productId: productAliases.productId })
    .from(productAliases)
    .where(
      and(
        eq(productAliases.rawName, rawName),
        eq(productAliases.storeChain, storeChain),
      ),
    );

  return match?.productId ?? null;
}

export async function ensureAlias(
  productId: string,
  rawName: string,
  storeChain: string,
): Promise<void> {
  await db
    .insert(productAliases)
    .values({ productId, rawName, storeChain })
    .onConflictDoNothing();
}
