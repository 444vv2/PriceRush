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

// Of a range ("10-13,5%") only the end counts: some titles give just that.
const QUANTITY = /(?:\d+(?:[.,]\d+)?\s*-\s*)?(\d+(?:[.,]\d+)?)\s*(%|шт|кг|гр|г|мл|л|см|мм|м|вт|w)(?!\p{L})/gu;
// How many packs: "4шт х 0,5л", "2*250г", "3х80шт", "30 ф/п х 2 г" or "2г*25шт".
const PACKS = /(?<![\d.,])(\d+)\s*(?:шт|ф\/п)?\s*[xх*×]\s*(?=\d+(?:[.,]\d+)?\s*(?:кг|гр|г|мл|л|шт)(?!\p{L}))|(?<=\d\s*(?:кг|гр|г|мл|л)\s*[xх*×]\s*)(\d+)(?![\d.,])/gu;
const TO_GRAMS: Record<string, number> = { кг: 1000, гр: 1, г: 1, л: 1000, мл: 1 };
const TO_MM: Record<string, number> = { см: 10, мм: 1 };
// A title may add one descriptive word ("густий", a brand prefix); two or more
// usually name a different variant ("яблуко вишня", "Black Barrel").
const MAX_EXTRA_WORDS = 1;
// Packaging and filler words that retailers add or drop at will.
const IGNORED_WORDS = new Set(['пет', 'пак', 'упак', 'вак', 'тм', 'акція', 'новинка']);

// Another product even when only one title says so. Not for a soft drink
// ("напій"): that is alcohol-free whether the title says it or not.
const VARIANTS = [
  /^(?!.*нап[іо][йї]).*(?:безалк|б\/а(?!\p{L})|№\s*0(?!\d))/u,
  /(?<!\p{L})(?:zero|зеро)(?!\p{L})/u,
  /(?<!\p{L})(?:light|лайт)(?!\p{L})/u,
];

const KINDS = ['percent', 'pieces', 'weight', 'size', 'length', 'power'] as const;
type QuantityKind = (typeof KINDS)[number];

function quantities(title: string): Record<QuantityKind, Set<number>> {
  const found = Object.fromEntries(
    KINDS.map((kind) => [kind, new Set<number>()]),
  ) as Record<QuantityKind, Set<number>>;
  for (const [, raw, unit] of title.matchAll(QUANTITY)) {
    const value = Number(raw.replace(',', '.'));
    if (unit === '%') found.percent.add(value);
    else if (unit === 'шт') found.pieces.add(value);
    else if (unit === 'м') found.length.add(value);
    else if (unit === 'вт' || unit === 'w') found.power.add(value);
    else if (unit in TO_MM) found.size.add(Math.round(value * TO_MM[unit]));
    else found.weight.add(Math.round(value * TO_GRAMS[unit]));
  }
  return found;
}

function packs(title: string): number | null {
  const [match] = title.matchAll(PACKS);
  return match ? Number(match[1] ?? match[2]) : null;
}

/** Numbers that are not quantities: a size, stars, a set number of a toy. */
function plainNumbers(title: string): Set<string> {
  const text = title.replace(PACKS, ' ').replace(QUANTITY, ' ');
  return new Set(text.match(/(?<![\p{L}\d])\d+(?![\p{L}\d])/gu) ?? []);
}

const includesAll = (a: Set<string>, b: Set<string>) => [...b].every((n) => a.has(n));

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
 * False when two titles describe different products: a different fat %, piece
 * count, weight, size or power, an alcohol-free, zero or light variant and the
 * usual one, a multipack and a single item, both sides carrying a word the other lacks
 * ("Йогурт Вишня" vs "Йогурт Персик") or a number the other lacks
 * ("LEGO 77076" vs "LEGO 77070"), or one side adding more than one word
 * ("Нектар яблучний" vs "Нектар яблуко вишня пастеризований").
 */
export function titlesCompatible(a: string, b: string): boolean {
  const left = fixHomoglyphs(a).toLowerCase();
  const right = fixHomoglyphs(b).toLowerCase();

  const qa = quantities(left);
  const qb = quantities(right);
  for (const kind of KINDS) {
    if (qa[kind].size && qb[kind].size) {
      const sa = [...qa[kind]].sort().join();
      const sb = [...qb[kind]].sort().join();
      if (sa !== sb) return false;
    }
  }

  if (VARIANTS.some((variant) => variant.test(left) !== variant.test(right))) return false;

  const packsLeft = packs(left);
  const packsRight = packs(right);
  if (packsLeft !== null || packsRight !== null) {
    // "135г 2шт" is "2*135г"; a title that says nothing means one item.
    const [piecesLeft = 1] = qa.pieces;
    const [piecesRight = 1] = qb.pieces;
    if ((packsLeft ?? piecesLeft) !== (packsRight ?? piecesRight)) return false;
  }

  const na = plainNumbers(left);
  const nb = plainNumbers(right);
  if (!includesAll(na, nb) && !includesAll(nb, na)) return false;

  const wa = words(left);
  const wb = words(right);
  const onlyLeft = wa.filter((w) => !wb.some((v) => sameWord(w, v)));
  const onlyRight = wb.filter((w) => !wa.some((v) => sameWord(w, v)));
  if (onlyLeft.length > 0 && onlyRight.length > 0) return false;
  return Math.max(onlyLeft.length, onlyRight.length) <= MAX_EXTRA_WORDS;
}
