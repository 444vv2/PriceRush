import { eq, sql } from 'drizzle-orm';
import { products } from '@pricerush/shared-types';
import type { RawPriceMessage } from '@pricerush/shared-types';
import { db } from './db';
import { findProductIdByAlias, ensureAlias } from './product-alias';

const SIMILARITY_THRESHOLD = 0.5;

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function findByBarcode(
  barcode: string | undefined,
): Promise<string | null> {
  if (!barcode) return null;

  const [match] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.barcode, barcode));
  return match?.id ?? null;
}

async function findByFuzzyName(rawName: string): Promise<string | null> {
  const normalized = normalizeName(rawName);

  const [match] = await db
    .select({ id: products.id })
    .from(products)
    .where(
      sql`similarity(lower(${products.canonicalName}), ${normalized}) > ${SIMILARITY_THRESHOLD}`,
    )
    .orderBy(
      sql`similarity(lower(${products.canonicalName}), ${normalized}) desc`,
    )
    .limit(1);

  return match?.id ?? null;
}

export async function findMatchingProductId(
  msg: RawPriceMessage,
): Promise<string | null> {
  const byAlias = await findProductIdByAlias(msg.rawName, msg.storeChain);
  if (byAlias) return byAlias;

  const byBarcode = await findByBarcode(msg.barcode);
  if (byBarcode) return byBarcode;

  return findByFuzzyName(msg.rawName);
}

export interface UpsertResult {
  productId: string;
  wasCreated: boolean;
}

export async function upsertProduct(
  msg: RawPriceMessage,
): Promise<UpsertResult> {
  const existingId = await findMatchingProductId(msg);

  if (existingId) {
    const metadata = {
      ...(msg.category ? { category: msg.category } : {}),
      ...(msg.imageUrl ? { imageUrl: msg.imageUrl } : {}),
    };

    if (Object.keys(metadata).length > 0) {
      await db
        .update(products)
        .set(metadata)
        .where(eq(products.id, existingId));
    }

    await ensureAlias(existingId, msg.rawName, msg.storeChain);

    return { productId: existingId, wasCreated: false };
  }

  const [created] = await db
    .insert(products)
    .values({
      canonicalName: msg.rawName,
      barcode: msg.barcode ?? null,
      category: msg.category ?? null,
      imageUrl: msg.imageUrl ?? null,
    })
    .returning({ id: products.id });

  await ensureAlias(created.id, msg.rawName, msg.storeChain);

  return { productId: created.id, wasCreated: true };
}
