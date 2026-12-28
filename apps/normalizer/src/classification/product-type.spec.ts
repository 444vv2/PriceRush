import { classifyProduct } from './product-type';

describe('classifyProduct', () => {
  it.each([
    ['Шоколад молочний Milka з цілим мигдалем 90г', 'sweets_snacks'],
    ['Сир «Комо» «Сметанковий» 50%, 100г', 'dairy_eggs'],
    ['Крем-сир Philadelphia Original 175г', 'dairy_eggs'],
    ['Крем-суп 17 г Reeva курячий з крутонами м/уп', 'grocery'],
    ['Крем-десерт Elle&Vire шоколадний 3,2% стакан, 100г', 'sweets_snacks'],
    ['Паста зубна 100мл Sensodyne Pronamel к/уп', 'personal_care'],
    ['Паста томатна Чумак 70г', 'grocery'],
    ['КВАСОЛЯ БІЛА Ж/Б 400Г', 'grocery'],
    ['Квас Ярило хлібний 1,5л', 'drinks'],
    ['Ікра з кабачків Ніжин 300г', 'grocery'],
    ['Ікра лососева зерниста 100г', 'meat_fish'],
    ['Морозиво Рудь Цукрова вата 70г', 'frozen'],
    ['Гель для душу Nivea Creme Soft 750мл', 'personal_care'],
    ['Олія для масажу Mayur 120мл', 'personal_care'],
    ['Олія масажна Green Pharmacy антицелюлітна 200мл', 'personal_care'],
    ['Олія для губ Pupa Pleasure 02, 5мл', 'personal_care'],
    ['Олія для догляду за кутикулою Colour intense Almond, 2,5мл', 'personal_care'],
    ['Олія для зняття макіяжу Caudalie Vinoclean, 75мл', 'personal_care'],
    ['Олія для вмивання Izeze Black Cumin гідрофільна, 200мл', 'personal_care'],
    ['Олія-гель гідрофільна RoBeauty, 175мл', 'personal_care'],
    ['Олія виноградна La Espanola 500мл', 'grocery'],
    ['Гель для прання Persil Color 1,5л', 'household'],
    ['Конструктор LEGO DUPLO Town Уперше: візит до лікаря 10449, шт', 'toys'],
    ['Корм вологий Гав! з яловичиною для дорослих собак 1,25кг', 'pets'],
    ['Шкарпетки чоловічі Легка Хода 6391 темно-сірі р.29, 1 пара', 'clothing'],
    ['Пюре 180 г Чудо-чадо Вітамінний салатик', 'baby'],
    ['Гор Класична 40% 0.25Л Козацька Рада', 'alcohol'],
    ['Джин Beefeater безалкогольний 0,7л', 'drinks'],
    ['Пиво Спец Б/А Grapef Seth/Ril Ж/Б 0.5Л Garage', 'drinks'],
    ['Тарілка глибока MBM Home Blue 14 см KP-48, шт', 'home_holiday'],
    ['Фарба акрилова Оффтоп 12 кольорів GSB9515', 'home_holiday'],
    ['Пивo 0,48 л Львівськe Різдвянe тeмнe ж/б', 'alcohol'],
    ['Трубочки «Золоте зерно» «Тростинка» зі згущеним молоком, 100г', 'sweets_snacks'],
    ['«Пташине молоко» в упаковці, 100г', 'sweets_snacks'],
    ['Молоко Радимо пастеризоване 2,5% 870г', 'dairy_eggs'],
  ])('%s -> %s', (title, type) => {
    expect(classifyProduct(title)).toBe(type);
  });

  it('prefers the zakaz.ua category over the title', () => {
    expect(classifyProduct('Lagavulin 16 YO', 'whiskey-metro')).toBe('alcohol');
  });

  it.each([
    ['burger-and-hot-dog-buns-auchan', 'bakery'],
    ['adult-diapers-metro', 'personal_care'],
    ['whitener-for-clothes-auchan', 'household'],
    ['seasoning-for-chicken-novus', 'grocery'],
    ['chicken-eggs-metro', 'dairy_eggs'],
    ['dog-food-metro', 'pets'],
    ['diapers-novus', 'baby'],
  ])('reads the category %s as %s', (category, type) => {
    expect(classifyProduct('', category)).toBe(type);
  });

  it('ignores ATB promo slugs, which are not product types', () => {
    expect(classifyProduct('Локшина 65 г Glads рисова', 'Christmas_baskets')).toBe('grocery');
  });

  it('falls back to other', () => {
    expect(classifyProduct('Адвент-календар Chupa Chups Perfetti, 225г')).toBe('other');
  });
});
