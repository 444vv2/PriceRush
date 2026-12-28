import { extractBrand } from './brand-registry';
import { fixHomoglyphs } from './title-compat';

const WEIGHT_UNIT_TO_GRAMS: Record<string, number> = {
  кг: 1000,
  гр: 1,
  г: 1,
  л: 1000,
  мл: 1,
};

export interface NormalizedProduct {
  weightGrams: number | null;
  brand: string | null;
  cleanedTitle: string;
  normalizedKey: string;
}

function extractWeight(text: string): { value: number; unit: string } | null {
  const match = text.match(/(\d+[.,]?\d*)\s*(кг|гр|г|л|мл)(?![а-яіїєґa-zA-Z])/iu);
  if (!match) return null;

  const value = parseFloat(match[1].replace(',', '.'));
  const unit = match[2].toLowerCase();
  return isNaN(value) ? null : { value, unit };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .replace(/\s+/g, '_');
}

export async function normalizeProduct(
  rawName: string,
  description?: string,
): Promise<NormalizedProduct> {
  const title = fixHomoglyphs(rawName);
  const fullText = description ? `${title} ${description}` : title;

  const weight = extractWeight(fullText);
  const weightGrams = weight
    ? Math.round(weight.value * WEIGHT_UNIT_TO_GRAMS[weight.unit])
    : null;

  const brand = await extractBrand(fullText);

  const cleanedTitle = title
    .toLowerCase()
    .replace(/акція|новинка|знижка/gi, '')
    .trim();

  const keyParts = [
    (brand ?? 'unknown').toLowerCase(),
    slugify(cleanedTitle),
    weightGrams?.toString() ?? 'noweight',
  ];
  const normalizedKey = keyParts.join('_');

  return { weightGrams, brand, cleanedTitle, normalizedKey };
}
