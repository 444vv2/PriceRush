/**
 * Assigns products.type to every product and sets the brand from the brand
 * registry (except for zakaz.ua products, whose brand is the retailer's).
 * Safe to re-run.
 *
 *   npm run backfill:types -w normalizer
 */
import 'dotenv/config';
import { sql } from 'drizzle-orm';
import { brands } from '@pricerush/shared-types';
import { db, pool } from './db';
import { classifyProduct } from './classification/product-type';
import { findKnownBrand } from './matching/brand-registry';

const BATCH = 500;
// zakaz.ua products carry the retailer's own trademark; keep it. Other brands
// were found in the registry and are recomputed, so lookup fixes apply.
const ZAKAZ_SLUG = /-(novus|metro|auchan)$/;

async function main(): Promise<void> {
  const known = (await db.select({ name: brands.name }).from(brands)).map((b) => b.name);
  const result = await db.execute(
    sql`select id, canonical_name, category, brand, type from products`,
  );
  const rows = result.rows as {
    id: string;
    canonical_name: string;
    category: string | null;
    brand: string | null;
    type: string;
  }[];

  const changes = rows
    .map((r) => ({
      id: r.id,
      type: classifyProduct(r.canonical_name, r.category),
      brand:
        r.category && ZAKAZ_SLUG.test(r.category)
          ? r.brand
          : (findKnownBrand(r.canonical_name, known) ?? r.brand),
      before: r,
    }))
    .filter((c) => c.type !== c.before.type || c.brand !== c.before.brand);

  for (let i = 0; i < changes.length; i += BATCH) {
    const values = sql.join(
      changes.slice(i, i + BATCH).map((c) => sql`(${c.id}::uuid, ${c.type}, ${c.brand})`),
      sql`, `,
    );
    await db.execute(sql`
      update products p set type = v.type, brand = v.brand
      from (values ${values}) as v(id, type, brand)
      where p.id = v.id`);
  }

  const withBrand = rows.filter((r) => r.brand).length;
  const newBrands = changes.filter((c) => !c.before.brand && c.brand).length;
  console.log(
    `products: ${rows.length}, updated: ${changes.length}, ` +
      `brands: ${withBrand} -> ${withBrand + newBrands} (registry ${known.length})`,
  );
  await pool.end();
}

main().catch((err) => {
  console.error('Backfill failed:', err);
  process.exit(1);
});
