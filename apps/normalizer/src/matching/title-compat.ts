// Latin letters that look like Cyrillic ones. Some retailers (ATB) mix them into
// Cyrillic words ("Пивo", "тeмнe"), which breaks trigram similarity.
const LATIN_TO_CYRILLIC: Record<string, string> = {
  a: 'а', c: 'с', e: 'е', i: 'і', o: 'о', p: 'р', x: 'х', y: 'у',
  A: 'А', B: 'В', C: 'С', E: 'Е', H: 'Н', I: 'І', K: 'К', M: 'М',
  O: 'О', P: 'Р', T: 'Т', X: 'Х',
};

/** Replaces look-alike Latin letters inside words that also contain Cyrillic. */
export function fixHomoglyphs(text: string): string {
  return text.replace(/\p{L}+/gu, (word) =>
    /\p{Script=Cyrillic}/u.test(word)
      ? word.replace(/[aceiopxyABCEHIKMOPTX]/g, (ch) => LATIN_TO_CYRILLIC[ch])
      : word,
  );
}

const QUANTITY = /(\d+(?:[.,]\d+)?)\s*(%|шт|кг|г|мл|л|см|мм)(?!\p{L})/gu;
const TO_GRAMS: Record<string, number> = { кг: 1000, г: 1, л: 1000, мл: 1 };
const TO_MM: Record<string, number> = { см: 10, мм: 1 };
// A title may add one descriptive word ("густий", a brand prefix); two or more
// usually name a different variant ("яблуко вишня", "Black Barrel").
const MAX_EXTRA_WORDS = 1;
// Packaging and filler words that retailers add or drop at will.
const IGNORED_WORDS = new Set(['пет', 'пак', 'упак', 'вак', 'тм', 'акція', 'новинка']);

type QuantityKind = 'percent' | 'pieces' | 'weight' | 'size';

function quantities(title: string): Record<QuantityKind, Set<number>> {
  const found = { percent: new Set<number>(), pieces: new Set<number>(), weight: new Set<number>(), size: new Set<number>() };
  for (const [, raw, unit] of title.matchAll(QUANTITY)) {
    const value = Number(raw.replace(',', '.'));
    if (unit === '%') found.percent.add(value);
    else if (unit === 'шт') found.pieces.add(value);
    else if (unit in TO_MM) found.size.add(Math.round(value * TO_MM[unit]));
    else found.weight.add(Math.round(value * TO_GRAMS[unit]));
  }
  return found;
}

function words(title: string): string[] {
  const text = title.replace(QUANTITY, ' ');
  return [...new Set(text.match(/\p{L}{3,}/gu) ?? [])].filter(
    (w) => !IGNORED_WORDS.has(w),
  );
}

function commonPrefix(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

// Same word when one abbreviates the other ("паст" / "пастеризоване") or only
// the ending differs ("чорниця" / "чорниці").
const sameWord = (a: string, b: string) =>
  a.startsWith(b) ||
  b.startsWith(a) ||
  commonPrefix(a, b) >= Math.max(4, Math.min(a.length, b.length) - 2);

/**
 * False when two titles describe different products: a different fat %,
 * piece count, weight or size, both sides carrying a word the other lacks
 * ("Йогурт Вишня" vs "Йогурт Персик"), or one side adding more than one word
 * ("Нектар яблучний" vs "Нектар яблуко вишня пастеризований").
 */
export function titlesCompatible(a: string, b: string): boolean {
  const left = fixHomoglyphs(a).toLowerCase();
  const right = fixHomoglyphs(b).toLowerCase();

  const qa = quantities(left);
  const qb = quantities(right);
  for (const kind of ['percent', 'pieces', 'weight', 'size'] as const) {
    if (qa[kind].size && qb[kind].size) {
      const sa = [...qa[kind]].sort().join();
      const sb = [...qb[kind]].sort().join();
      if (sa !== sb) return false;
    }
  }

  const wa = words(left);
  const wb = words(right);
  const onlyLeft = wa.filter((w) => !wb.some((v) => sameWord(w, v)));
  const onlyRight = wb.filter((w) => !wa.some((v) => sameWord(w, v)));
  if (onlyLeft.length > 0 && onlyRight.length > 0) return false;
  return Math.max(onlyLeft.length, onlyRight.length) <= MAX_EXTRA_WORDS;
}
