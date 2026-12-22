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
