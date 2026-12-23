import { brands } from '@pricerush/shared-types';
import { db } from './../db';

const TM_PATTERN = /ТМ\s*[«"“]([^»"”]+)[»"”]/iu;
const CACHE_TTL_MS = 5 * 60 * 1000;

let cachedBrands: string[] = [];
let cacheLoadedAt = 0;

async function loadBrandsCache(): Promise<string[]> {
  const now = Date.now();
  if (now - cacheLoadedAt < CACHE_TTL_MS && cachedBrands.length > 0) {
    return cachedBrands;
  }

  const rows = await db.select({ name: brands.name }).from(brands);
  cachedBrands = rows.map((r) => r.name);
  cacheLoadedAt = now;
  return cachedBrands;
}

async function registerBrandIfNew(name: string): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) return;

  await db.insert(brands).values({ name: trimmed }).onConflictDoNothing();

  if (!cachedBrands.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
    cachedBrands.push(trimmed);
  }
}

export async function extractBrand(text: string): Promise<string | null> {
  const explicitMatch = text.match(TM_PATTERN);
  if (explicitMatch) {
    const brandName = explicitMatch[1].trim();
    await registerBrandIfNew(brandName);
    return brandName;
  }

  const known = await loadBrandsCache();
  const lowerText = text.toLowerCase();
  return known.find((brand) => lowerText.includes(brand.toLowerCase())) ?? null;
}
