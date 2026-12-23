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

export async function registerBrandIfNew(name: string): Promise<void> {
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

  return findKnownBrand(text, await loadBrandsCache());
}

// Retailers write the apostrophe as ', `, ’ or ʼ ("Dewar`s" vs "Dewar's").
const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/[®™©]/g, '')
    .replace(/[`’ʼ‘]/g, "'")
    .match(/[\p{L}\p{N}&']+/gu) ?? [];

/**
 * Known brand that appears in the text as whole words: the one with the most
 * words, then the one that comes first ("LEGO Friends" -> LEGO). Substring
 * matching is not enough once the registry holds thousands of trademarks:
 * "Ок" would be found inside "Окунь".
 */
const brandTokens = new Map<string, string[]>();

export function findKnownBrand(text: string, known: string[]): string | null {
  const words = tokens(text);
  let best: { name: string; size: number; at: number } | null = null;
  for (const name of known) {
    let brandWords = brandTokens.get(name);
    if (!brandWords) {
      brandWords = tokens(name);
      brandTokens.set(name, brandWords);
    }
    if (brandWords.length === 0) continue;
    const size = brandWords.length;
    if (best && size < best.size) continue;
    for (let i = 0; i + size <= words.length; i++) {
      if (best && size === best.size && i >= best.at) break;
      if (brandWords.every((w, j) => words[i + j] === w)) {
        best = { name, size, at: i };
        break;
      }
    }
  }
  return best?.name ?? null;
}
