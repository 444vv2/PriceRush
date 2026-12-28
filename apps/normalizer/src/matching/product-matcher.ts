import { eq, sql, and, or, isNotNull, isNull, type Column } from 'drizzle-orm';
import { products, productAliases } from '@pricerush/shared-types';
import type { RawPriceMessage } from '@pricerush/shared-types';
import { db } from './../db';
import { findProductIdByAlias, ensureAlias } from './product-alias';
import { normalizeProduct, NormalizedProduct } from './normalize-product';
import { fixHomoglyphs, titlesCompatible } from './title-compat';
import { registerBrandIfNew } from './brand-registry';
import { classifyProduct, ZAKAZ_SLUG } from '../classification/product-type';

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

/** With a barcode only a product that has none fits: an equal one matched earlier. */
async function findByNormalizedKey(
  normalizedKey: string,
  barcode: string | undefined,
): Promise<string | null> {
  const [match] = await db
    .select({ id: products.id })
    .from(products)
    .where(
      and(
        eq(products.normalizedKey, normalizedKey),
        barcode ? isNull(products.barcode) : undefined,
      ),
    );
  return match?.id ?? null;
}

async function hasBarcode(productId: string): Promise<boolean> {
  const [match] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, productId), isNotNull(products.barcode)));
  return match !== undefined;
}

const FUZZY_CANDIDATES = 10;

/**
 * Most similar existing product that can be the same item. A candidate is
 * skipped when it already has an alias from this chain (a chain lists each
 * item once), has a different barcode or brand, a different or unknown
 * weight, or a title that names a different variant.
 */
async function findByFuzzyName(
  msg: RawPriceMessage,
  normalized: NormalizedProduct,
): Promise<string | null> {
  const { cleanedTitle, weightGrams, brand } = normalized;
  const similarity = sql`similarity(lower(${products.canonicalName}), ${cleanedTitle})`;

  const candidates = await db
    .select({
      id: products.id,
      canonicalName: products.canonicalName,
      brand: products.brand,
    })
    .from(products)
    .where(
      and(
        sql`${similarity} > ${SIMILARITY_THRESHOLD}`,
        weightGrams !== null
          ? eq(products.weightGrams, weightGrams.toString())
          : isNull(products.weightGrams),
        sql`not exists (select 1 from ${productAliases} where ${productAliases.productId} = ${products.id} and ${productAliases.storeChain} = ${msg.storeChain})`,
        // An equal barcode would have matched earlier, so any barcode here differs.
        msg.barcode ? isNull(products.barcode) : undefined,
        brand
          ? or(isNull(products.brand), sql`lower(${products.brand}) = lower(${brand})`)
          : undefined,
      ),
    )
    .orderBy(sql`${similarity} desc`)
    .limit(FUZZY_CANDIDATES);

  const match = candidates.find((c) =>
    titlesCompatible(cleanedTitle, c.canonicalName, [msg.brand ?? brand, c.brand]),
  );
  return match?.id ?? null;
}

export async function findMatchingProductId(
  msg: RawPriceMessage,
  normalized: NormalizedProduct,
): Promise<string | null> {
  // Before the alias: a chain may give two items the same title.
  const byBarcode = await findByBarcode(msg.barcode);
  if (byBarcode) return byBarcode;

  const byAlias = await findProductIdByAlias(msg.rawName, msg.storeChain);
  // An unknown barcode and a product with another one are two items.
  if (byAlias && !(msg.barcode && (await hasBarcode(byAlias)))) return byAlias;

  const byKey = await findByNormalizedKey(normalized.normalizedKey, msg.barcode);
  if (byKey) return byKey;

  return findByFuzzyName(msg, normalized);
}

/**
 * zakaz.ua states the category and the trademark, other chains only let us
 * guess them, so a guess never replaces what a zakaz.ua product already has.
 */
const unlessZakaz = (column: Column, guess: string) =>
  sql`case when ${products.category} ~ ${ZAKAZ_SLUG.source} and nullif(${column}, 'other') is not null then ${column} else ${guess} end`;

/** Fills an empty barcode; the column is unique, so not with one already taken. */
const barcodeIfFree = (barcode: string) =>
  sql`coalesce(${products.barcode}, (select ${barcode}::text where not exists (select 1 from products taken where taken.barcode = ${barcode})))`;

/**
 * The product has no barcode and is the item the title names. An alias saved by
 * older rules may lead to another item, and a wrong barcode would bind them for good.
 */
async function lacksBarcodeOf(
  productId: string,
  rawName: string,
  brand: string | null,
): Promise<boolean> {
  const [product] = await db
    .select({ canonicalName: products.canonicalName, brand: products.brand })
    .from(products)
    .where(and(eq(products.id, productId), isNull(products.barcode)));
  return (
    product !== undefined &&
    titlesCompatible(rawName, product.canonicalName, [brand, product.brand])
  );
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

  // A retailer-stated trademark goes into the registry, so the same brand is
  // then recognised in other chains' titles.
  if (msg.brand) await registerBrandIfNew(msg.brand);
  const brand = msg.brand ?? normalized.brand;
  const type = classifyProduct(msg.rawName, msg.category);

  if (existingId) {
    const fromZakaz = ZAKAZ_SLUG.test(msg.category ?? '');
    const value = (column: Column, text: string) =>
      fromZakaz ? text : unlessZakaz(column, text);
    const metadata = {
      ...(msg.category ? { category: value(products.category, msg.category) } : {}),
      ...(msg.imageUrl ? { imageUrl: msg.imageUrl } : {}),
      // A zakaz.ua message may lack the trademark: then its brand is a guess too.
      ...(brand ? { brand: msg.brand ?? unlessZakaz(products.brand, brand) } : {}),
      ...(type !== 'other' ? { type: value(products.type, type) } : {}),
      ...(msg.barcode && (await lacksBarcodeOf(existingId, msg.rawName, brand))
        ? { barcode: barcodeIfFree(msg.barcode) }
        : {}),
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
      brand,
      type,
      weightGrams: normalized.weightGrams?.toString() ?? null,
      normalizedKey: normalized.normalizedKey,
    })
    .returning({ id: products.id });

  await ensureAlias(created.id, msg.rawName, msg.storeChain);
  return { productId: created.id, wasCreated: true };
}
