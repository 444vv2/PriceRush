import { fixHomoglyphs } from './title-compat';

describe('fixHomoglyphs', () => {
  it('replaces Latin look-alikes inside Cyrillic words', () => {
    // "Пивo", "Львівськe", "тeмнe" carry Latin o/e (real ATB title)
    const fixed = fixHomoglyphs('Пивo 0,48 л Львівськe Різдвянe тeмнe ж/б');
    expect(fixed).toBe('Пиво 0,48 л Львівське Різдвяне темне ж/б');
    expect(fixed).not.toMatch(/[a-z]/i);
  });

  it('leaves Latin-only words alone', () => {
    expect(fixHomoglyphs('Віскі 40% 0.7Л JAMESON Coca-Cola')).toBe(
      'Віскі 40% 0.7Л JAMESON Coca-Cola',
    );
  });
});
