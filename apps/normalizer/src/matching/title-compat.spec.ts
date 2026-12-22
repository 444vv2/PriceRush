import { fixHomoglyphs, titlesCompatible } from './title-compat';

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

// Pairs below are real merges found in the database.
describe('titlesCompatible', () => {
  it.each([
    ['ЙОГУРТ ВИШНЯ 2.5% 290Г ДОЛЬЧЕ', 'ЙОГУРТ ПЕРСИК 2.5% 290Г ДОЛЬЧЕ'],
    ['МОЛОКО УЛЬТРАПАСТЕРИЗОВАНЕ 1% 900Г ТРАДИЦІЯ', 'МОЛОКО УЛЬТРАПАСТЕРИЗОВАНЕ 2.5% 900Г ТРАДИЦІЯ'],
    ['Молоко Паст 2.5% Пет 870Г Радимо', 'Ряжанка 2.5% Пет 870Г Радимо'],
    ['Сир Mlekpol Гауда нарізаний 45% 150г', 'Сир Mlekpol Едам нарізаний 45% 150г'],
    ['Сир Bergader Камамбер 51% 150г', 'Сир Bergader Брі 51% 150г'],
    ['Бритви одноразові чоловічі Gillette Blue 3 Comfort 3шт', 'Бритви одноразові чоловічі Gillette Blue 3 Comfort 12шт'],
    ['Сир Kaserei Champignon Cambozola Classic 70%, 1 кг', 'Сир Kaserei Champignon Dorblu Classic 50%, 1 кг'],
    ['Бренді Aznauri 5 років 40% 0,7л', 'Бренді Aznauri 3 роки 40% 0,7л'],
    ['Кетчуп Королівський Смак Лагідний 250г', 'Кетчуп Чумак Лагідний 250г'],
    ['Нектар Наш Сік яблучний 1,93л', 'Нектар Наш Сік Яблуко вишня пастеризований, 1,93л'],
    ['Шоколад молочний Milka з цілим мигдалем 90г', 'Шоколад молочний Milka, 90г'],
    ['ВІСКІ 40% 0.7Л JAMESON', 'Віскі Jameson Black Barrel 40% 0,7л'],
    ['Сковорода Krauff з кришкою 20см', 'Сковорода Krauff алюмінієва з кришкою 26 см 25-45-294, шт'],
  ])('rejects %s ~ %s', (a, b) => {
    expect(titlesCompatible(a, b)).toBe(false);
  });

  it.each([
    ['ЙОГУРТ БІЛИЙ ГУСТИЙ 1.6% 300Г МОЛОКІЯ', 'Йогурт Молокія білий 1,6% 300г'],
    ['Молоко Паст 2.5% Пет 870Г Радимо', 'Молоко Радимо пастеризоване 2,5% 870г'],
    ['Кока-Кола 0.5л', 'Кока-Кола 500мл'],
    ['Пивo 0,48 л Львівськe Різдвянe тeмнe ж/б', 'Пиво Львівське Різдвяне темне 0.48л'],
    ['Десерт Konti Bonjour зі смаком чорниця-маскарпоне 232г', 'Десерт Bonjour зі смаком чорниці та маскарпоне, 232г'],
  ])('accepts %s ~ %s', (a, b) => {
    expect(titlesCompatible(a, b)).toBe(true);
  });
});

