import { eq, sql, and } from 'drizzle-orm';
import { products } from '@pricerush/shared-types';
import type { RawPriceMessage } from '@pricerush/shared-types';
import { db } from './../db';
import { findProductIdByAlias, ensureAlias } from './product-alias';
import { normalizeProduct, NormalizedProduct } from './normalize-product';
import { fixHomoglyphs } from './title-compat';

const SIMILARITY_THRESHOLD = 0.5;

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

async function findByNormalizedKey(
  normalizedKey: string,
): Promise<string | null> {
  const [match] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.normalizedKey, normalizedKey));
  return match?.id ?? null;
}

async function findByFuzzyName(
  cleanedTitle: string,
  weightGrams: number | null,
): Promise<string | null> {
  const weightCondition =
    weightGrams !== null
      ? eq(products.weightGrams, weightGrams.toString())
      : undefined;

  const similarityCondition = sql`similarity(lower(${products.canonicalName}), ${cleanedTitle}) > ${SIMILARITY_THRESHOLD}`;

  const [match] = await db
    .select({ id: products.id })
    .from(products)
    .where(
      weightCondition
        ? and(weightCondition, similarityCondition)
        : similarityCondition,
    )
    .orderBy(
      sql`similarity(lower(${products.canonicalName}), ${cleanedTitle}) desc`,
    )
    .limit(1);

  return match?.id ?? null;
}

export async function findMatchingProductId(
  msg: RawPriceMessage,
  normalized: NormalizedProduct,
): Promise<string | null> {
  const byAlias = await findProductIdByAlias(msg.rawName, msg.storeChain);
  if (byAlias) return byAlias;

  const byBarcode = await findByBarcode(msg.barcode);
  if (byBarcode) return byBarcode;

  const byKey = await findByNormalizedKey(normalized.normalizedKey);
  if (byKey) return byKey;

  return findByFuzzyName(normalized.cleanedTitle, normalized.weightGrams);
}

export interface UpsertResult {
  productId: string;
  wasCreated: boolean;
}

export async function upsertProduct(
  msg: RawPriceMessage,
): Promise<UpsertResult> {
  const normalized = await normalizeProduct(msg.rawName);
  const existingId = await findMatchingProductId(msg, normalized);

  if (existingId) {
    const metadata = {
      ...(msg.category ? { category: msg.category } : {}),
      ...(msg.imageUrl ? { imageUrl: msg.imageUrl } : {}),
      ...(normalized.brand ? { brand: normalized.brand } : {}),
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
      canonicalName: fixHomoglyphs(msg.rawName),
      barcode: msg.barcode ?? null,
      category: msg.category ?? null,
      imageUrl: msg.imageUrl ?? null,
      brand: normalized.brand,
      weightGrams: normalized.weightGrams?.toString() ?? null,
      normalizedKey: normalized.normalizedKey,
    })
    .returning({ id: products.id });

  await ensureAlias(created.id, msg.rawName, msg.storeChain);
  return { productId: created.id, wasCreated: true };
}
