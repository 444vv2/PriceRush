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
    ['Кава мелена Lavazza Crema E Gusto 250г', 'Кава мелена Lavazza Crema e Gusto, 2*250г'],
    ['Пивo 0,5 л Carlsberg світлe ж/б', 'Пиво Carlsberg світле 5% 4шт х 0,5л'],
    ['ПИВО СВІТЛЕ BLANC 4.8% М/Б 0,33Л KRONENBOUR', 'Пиво Kronenbourg 1664 Blanc світле нефільтроване 4,8% 0,33л х 4шт'],
    ['Чай чорний Monomax Ceylon 2г*45шт', 'Чай чорний Monomax Ceylon, 25*1,5г'],
    ['Коньяк Закарпатський 3* 40% 0,5л', 'Коньяк Закарпатський 5* 40% 0,5л'],
    ['Конструктор Lego Fortnite Durrr Burger ресторан 77076', 'Конструктор LEGO Fortnite Durrr Burger 77070, шт'],
    ['Підгузки Pampers Pants 4', 'Підгузки Pampers Pants 6'],
    ['Пиво Lowenbrau Original світле 5,1% 0,5л', 'Пиво Lowenbrau Original світле безалкольне з/б, 0,5л'],
    ['Пиво Світле 1715 4.5% Ж/Б 0.48Л Львівське', 'Пиво «Львівське 1715» №0 світле безалкогольне з/б, 0,48л'],
    ['Пиво Чернігівське світле 4,8% 0,5л', 'Пиво Чернігівське Light світле, 0,5л'],
    ['Напій Coca-Cola 0,5л', 'Напій Coca-Cola Zero 0,5л'],
    ['Ромовий напій Captain Morgan Spiced Gold 35% 0,7л', 'Ромовий напій Captain Morgan Spiced Gold безалкогольний 0,7л'],
    ['Напій винний Martini Floreale солодкий 0,75л', 'Напій винний Martini Floreale солодкий безалкогольний 0,75л'],
    ['Пиво Heineken світле 0,5л', 'Пиво Heineken 0.0 світле 0,5л'],
    ['Пиво Heineken світле 0,5л', 'Пиво Heineken світле 0,0% 0,5л'],
    ['Серветки вологі Pampers Fresh & Clean 4х80шт', 'Серветки вологі Pampers Fresh Clean дитячі, 15*80шт'],
    ['Лампа світлодіодна Enerlight A60 10Вт 4100K E27', 'Лампа світлодіодна Enerlight C37 9 Вт 4100K E14, шт'],
    ['Лампа світлодіодна Enerlight A60 10Вт 3000K E27', 'Лампа світлодіодна Enerlight A60 10 Вт 4100K E27, шт'],
    ['Крем Nivea Sun SPF30 200мл', 'Крем Nivea Sun SPF50 200мл'],
    ['Фольга Фрекен Бок 10м', 'Фольга Фрекен Бок 20м'],
    ['Горілка 0,5л Finlandia 40%', 'Горілка Finlandia «Журавлина», 0,5л'],
    ['ВІСКІ 40% 0.7Л JAMESON', 'Віскі Jameson Triple Triple, 0,7л'],
    ['ВІСКІ 40% 0.7Л JAMESON', 'Віскі James Wyld 40% 0,7л'],
    ['СМЕТАНА 15% 300Г МОЛОКІЯ', 'Сметана «Молокія» безлактозна 15%, 300г'],
    ['Сік 1 л Galicia яблучний прямого віджиму', 'Сік Galicia яблучно-чорничний прямого віджиму, 1л'],
    ['Молоко Молокія Ультра ультрапастеризоване 2,5% 900г', 'Молоко ультрапастеризоване «Премія»® 2,5%, 900г'],
    ['Коньяк Martell VS 40% 0,7л', 'Коньяк Martell ХО 40% в коробці, 0,7л'],
  ])('rejects %s ~ %s', (a, b) => {
    expect(titlesCompatible(a, b)).toBe(false);
  });

  it.each([
    ['ЙОГУРТ БІЛИЙ ГУСТИЙ 1.6% 300Г МОЛОКІЯ', 'Йогурт Молокія білий 1,6% 300г'],
    ['Молоко Паст 2.5% Пет 870Г Радимо', 'Молоко Радимо пастеризоване 2,5% 870г'],
    ['Кока-Кола 0.5л', 'Кока-Кола 500мл'],
    ['Пивo 0,48 л Львівськe Різдвянe тeмнe ж/б', 'Пиво Львівське Різдвяне темне 0.48л'],
    ['Мило тверде Duru Hydro Pure з екстрактом алое вера 135г 2шт', 'Мило Duru Hydro Pure з екстрактом алое вера, 2*135г'],
    ['Чай чорний Lipton Yellow Label 2г*25шт', 'Чай чорний Lipton Yellow Label, 25*2г'],
    ['Вино ігристе Артемівське витримане бiле брют 13,5% 0,75л', 'ВИНО ІГРИСТЕ ВИТРИМАНЕ БІЛЕ БРЮТ 10-13.5% 0.75Л АРТЕМІВСЬКЕ'],
    ['Підгузки-трусики Huggies Little Movers для дівчаток Pants 5 13-17кг 48шт', 'Підгузки-трусики для дівчаток Huggies Little Movers 5 (12-17 кг), 48шт'],
    ['Пиво Kronenbourg 1664 Blanc світле нефільтроване 4,8% 0,33л х 4шт', 'Пиво Kronenbourg Blanc світле нефільтроване з/б, 4*0,33л'],
    ['Напій енергетичний Non Stop Original без цукру 0,5л', 'Напій енергетичний Non Stop Original безалкогольний без цукру, 500мл'],
    ['Пиво Heineken 0.0 світле 0,5л', 'Пиво Heineken безалкогольне світле 0,5л'],
    ['Напій Виноградний 1л', 'Напій Виноградний безалкогольний 1л'],
    ['Вареники 400 гр Своя Лінія з картоплею', 'Вареники Своя Лінія з картоплею 400г'],
    ['СОУС ТАРТАР ДОЙП 200Г ЧУМАК', 'Соус «Чумак» «Тартар», 200г'],
    ['Пиво Stella Artois світле 5% 0,5л', 'Пиво 0,5 л Stella Artois'],
    ['Горілка Grey Goose 40% 0,7л', 'Горілка Grey Goose в коробці, 0,7л'],
  ])('accepts %s ~ %s', (a, b) => {
    expect(titlesCompatible(a, b)).toBe(true);
  });

  it('lets one title leave out the brand, but only a known one', () => {
    const full = 'Десерт Konti Bonjour зі смаком чорниця-маскарпоне 232г';
    const short = 'Десерт Bonjour зі смаком чорниці та маскарпоне, 232г';
    expect(titlesCompatible(full, short, ['Konti', null])).toBe(true);
    expect(titlesCompatible(full, short)).toBe(false);
  });
});

