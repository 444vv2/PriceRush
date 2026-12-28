import type { ProductType } from '@pricerush/shared-types';
import { fixHomoglyphs } from '../matching/title-compat';

/**
 * English words in zakaz.ua category slugs ("red-wine-novus",
 * "candies-and-chocolate-bars-metro"). Checked before the title because
 * they come from the retailer's own catalogue.
 */
const CATEGORY_WORDS: [ProductType, string[]][] = [
  // First words of slugs whose other words mislead: "burger-and-hot-dog-buns",
  // "adult-diapers", "whitener-for-clothes", "seasoning-for-chicken".
  ['bakery', ['burger']],
  ['personal_care', ['adult']],
  ['household', ['whitener']],
  ['grocery', ['seasoning']],
  ['baby', ['baby', 'diapers', 'kids', 'children']],
  ['pets', ['pet', 'pets', 'cats', 'dogs', 'cat', 'dog', 'animals']],
  ['alcohol', ['wine', 'beer', 'whiskey', 'whisky', 'vodka', 'cognac', 'brandy', 'liqueur', 'liqueurs', 'rum', 'gin', 'tequila', 'champagne', 'sparkling', 'vermouth', 'cider', 'alcohol', 'bourbon', 'tinctures']],
  ['frozen', ['icecream', 'ice', 'frozen', 'dumplings']],
  ['dairy_eggs', ['cheese', 'milk', 'yogurt', 'yogurts', 'kefir', 'butter', 'eggs', 'dairy', 'cream', 'cottage', 'curd']],
  ['meat_fish', ['meat', 'sausage', 'sausages', 'fish', 'seafood', 'chicken', 'pork', 'beef', 'ham', 'caviar', 'poultry']],
  ['produce', ['vegetables', 'fruits', 'fruit', 'berries', 'greens', 'mushrooms', 'nuts']],
  ['bakery', ['bread', 'bakery', 'buns', 'loaf', 'pastry', 'cakes']],
  ['sweets_snacks', ['candies', 'chocolate', 'cookies', 'sweets', 'chips', 'snacks', 'waffles', 'biscuits', 'marshmallow', 'gum', 'crackers']],
  ['drinks', ['juice', 'juices', 'water', 'soda', 'tea', 'coffee', 'drinks', 'energy', 'lemonade', 'nectar', 'nectars']],
  ['grocery', ['cereals', 'pasta', 'flour', 'sugar', 'oil', 'sauces', 'sauce', 'spices', 'canned', 'grain', 'grains', 'rice', 'groats', 'ketchup', 'mayonnaise', 'honey', 'jam', 'salt', 'conservation']],
  ['household', ['brushes', 'detergent', 'detergents', 'cleaning', 'laundry', 'dishwashing', 'household', 'washing', 'garbage', 'bags', 'fresheners']],
  ['personal_care', ['hand', 'foot', 'bath', 'face', 'shampoo', 'shampoos', 'soap', 'toothpaste', 'deodorant', 'deodorants', 'cosmetics', 'razors', 'shaving', 'hygiene', 'hair', 'skin', 'shower', 'perfume']],
  ['toys', ['toys', 'toy', 'constructors', 'constructor', 'dolls', 'games', 'puzzles', 'guns']],
  ['clothing', ['clothes', 'clothing', 'socks', 'underwear', 'shoes', 'tights', 'slippers', 'textile']],
  ['home_holiday', ['decorations', 'garlands', 'plates', 'dishes', 'kitchen', 'home', 'gift', 'package', 'candles', 'christmas', 'year', 'tableware', 'cookware', 'pans', 'glasses', 'towels', 'batteries', 'books']],
];

interface TitleRule {
  type: ProductType;
  /** Word prefixes ("шампун" matches "шампунь", "шампуні"). */
  stems?: string[];
  /** Whole words, for short or ambiguous ones ("ром", "вино"). */
  words?: string[];
  /** The rule applies only when the whole title also matches this. */
  when?: RegExp;
}

const LAUNDRY = /прання|посуд|білизн|посудомий|унітаз|чищенн|миття|підлог|скла|плит|кухн/;
const BODY = /душ|волосс|тіла|обличч|рук|інтимн|бород|гоління|шкір|для губ(?!к)|масаж|кутикул|макіяж|вмиванн|гідрофільн/;

// Order matters only between rules that match the same word.
const TITLE_RULES: TitleRule[] = [
  { type: 'baby', stems: ['підгузк', 'дитяч'] },
  { type: 'baby', stems: ['пюре', 'суміш'], when: /місяц|дитяч|чудо.?чадо|hipp|gerber|humana|nestle|малюк|galicia baby|агуша/ },
  { type: 'pets', stems: ['корм', 'ласощ', 'наповнювач'] },
  { type: 'pets', stems: ['для котів', 'для собак'] },
  { type: 'alcohol', words: ['вино', 'вина', 'пиво', 'ром', 'джин', 'сидр', 'кава-лікер'], stems: ['віскі', 'горілк', 'коньяк', 'бренді', 'лікер', 'текіл', 'шампанськ', 'ігрист', 'вермут', 'настоянк', 'бурбон', 'кальвадос', 'граппа', 'абсент', 'сангрі', 'слабоалкогольн', 'алкогольн', 'просекко', 'портвейн', 'херес', 'мартіні', 'медовух', 'аперитив', 'біттер', 'наливк'] },
  { type: 'household', stems: ['гель', 'засіб', 'капсул', 'кондиціонер', 'таблетк', 'серветк', 'спрей', 'рідин'], when: LAUNDRY },
  { type: 'personal_care', stems: ['гель', 'засіб', 'кондиціонер', 'спрей', 'пінк', 'піна', 'олія', 'масло'], when: BODY },
  { type: 'household', stems: ['порошок', 'пральн', 'ополіскувач', 'освіжувач', 'відбілювач', 'плямовивід', 'антинакип', 'губк', 'фольг', 'пергамент', 'плівк', 'мішк', 'пакети для сміття', 'рукавички господарськ', 'аромадифузор', 'інсектицид', 'засіб'] },
  { type: 'dairy_eggs', stems: ['крем-сир'] },
  { type: 'grocery', stems: ['крем-суп', 'крем-брускет'] },
  { type: 'grocery', stems: ['ікра'], when: /кабач|баклаж|овоч|гриб/ },
  { type: 'personal_care', stems: ['паста'], when: /зубн|зубів/ },
  { type: 'sweets_snacks', stems: ['крем-десерт'] },
  { type: 'personal_care', stems: ['шампун', 'бальзам для', 'мило', 'зубн', 'дезодорант', 'антиперспірант', 'прокладк', 'тампон', 'бритв', 'лосьйон', 'маска для', 'крем-фарб', 'фарба для волосся', 'туалетн', 'парфум', 'помад', 'туш', 'лак для', 'вата', 'ватн', 'гігієнічн', 'станок', 'касети', 'скраб', 'міцелярн', 'тонік', 'сироватк для', 'патчі', 'крем'] },
  { type: 'toys', words: ['lego', 'гра'], stems: ['конструктор', 'іграшк', 'ляльк', 'пазл', 'машинк', "м'яч", 'мяч', 'пістолет', 'робот', 'трансформер', 'плюшев', 'настільна гра', 'розмальовк', 'пластилін', 'слайм'] },
  { type: 'clothing', stems: ['шкарпетк', 'колготк', 'футболк', 'шапк', 'рукавиц', 'рукавичк', 'светр', 'піжам', 'халат', 'тапочк', 'капці', 'взуття', 'шарф', 'легінс', 'білизн', 'труси', 'гольф', 'панчох', 'підслідник', 'кофт', 'сукн', 'штани', 'шорти', 'бюстгальтер', 'майк'] },
  { type: 'frozen', stems: ['морозив', 'пельмен', 'варени', 'заморожен', 'ескімо', 'пломбір', 'лід ', 'сорбет'] },
  { type: 'sweets_snacks', stems: ['шоколад', 'цукерк', 'печиво', 'вафл', 'батончик', 'чипс', 'снек', 'крекер', 'зефір', 'мармелад', 'халва', 'тістечк', 'торт', 'кекс', 'круасан', 'пряник', 'драже', 'жувальн', 'ж/г', 'льодяник', 'карамел', 'пастил', 'горіх', 'сухарик', 'попкорн', 'десерт', 'рулет', 'пудинг', 'желе', 'нуга', 'трюфел', 'праліне', 'макарун', 'маршмелоу', 'чурчхел', 'насіння', 'фісташк', 'мигдаль', 'кеш\'ю', 'арахіс', 'бісквіт', 'ласощ', 'трубочк', 'ріжок', 'ріжк', 'пташин', 'еклер', 'профітрол', 'штрудел'] },
  { type: 'dairy_eggs', words: ['сир', 'сирок', 'масло', 'молоко'], stems: ['йогурт', 'кефір', 'ряжанк', 'сметан', 'вершк', 'яйц', 'яйце', 'творог', 'айран', 'моцарел', 'бринз', 'фета', 'пармезан', 'маскарпоне', 'рікот', 'сир ', 'біфідо', 'простокваш', 'ацидофіл', 'маргарин', 'спред', 'камамбер', 'брі', 'гауда', 'дор блю', 'чеддер', 'сулугун', 'кисломолочн'] },
  { type: 'meat_fish', stems: ['ковбас', 'сосиск', 'сардельк', 'шинк', 'хамон', 'бекон', 'салямі', 'мясо', "м'ясо", 'філе', 'курк', 'курят', 'свинин', 'яловичин', 'фарш', 'стейк', 'крило', 'гомілк', 'стегн', 'окіст', 'паштет', 'риба', 'оселед', 'лосос', 'форел', 'скумбрі', 'тунець', 'тунц', 'ікра', 'креветк', 'кальмар', 'мідії', 'краб', 'шпроти', 'сардин', 'хек', 'минта', 'сьомг', 'сало', 'буженин', 'карбонад', 'балик', 'ковбаск', 'пастрамі', 'індич', 'качк', 'печінк', 'морепродукт', 'коктейль морськ', 'морський коктейль'] },
  { type: 'produce', stems: ['яблук', 'банан', 'апельсин', 'мандарин', 'лимон', 'лайм', 'грейпфрут', 'ківі', 'авокадо', 'ананас', 'виноград', 'груш', 'персик', 'слив', 'полуниц', 'черешн', 'вишн', 'малин', 'чорниц', 'голубик', 'гранат', 'хурм', 'манго', 'помідор', 'томат', 'огір', 'картопл', 'цибул', 'часник', 'морква', 'капуст', 'перець солодк', 'перець болгар', 'кабач', 'баклажан', 'буряк', 'батат', 'гриби', 'печериц', 'зелень', 'салат айсберг', 'салат ромен', 'шпинат', 'кавун', 'диня', 'редис', 'фрукт', 'овоч', 'ягід', 'ягод', 'імбир', 'селер', 'броколі', 'гарбуз', 'кукурудза солодк', 'сухофрукт', 'фінік', 'курага', 'родзинк', 'чорнослив', 'оливки', 'маслини'] },
  { type: 'bakery', stems: ['хліб', 'батон', 'багет', 'булк', 'булоч', 'лаваш', 'хлібц', 'тортилья', 'пита', 'бублик', 'сушки', 'паляниц', 'чіабат'] },
  { type: 'drinks', words: ['вода', 'чай', 'квас'], stems: ['сік', 'соки', 'нектар', 'напій', 'напої', 'лимонад', 'кава', 'кави', 'енергетик', 'морс', 'компот', 'смузі', 'какао', 'цикорій', 'капучино', 'мінеральн', 'кола', 'coca-cola', 'pepsi', 'фанта', 'спрайт'] },
  { type: 'grocery', stems: ['крупа', 'круп', 'рис', 'гречк', 'пшон', 'макарон', 'спагеті', 'локшин', 'вермішел', 'борошн', 'цукор', 'сіль', 'олія', 'оцет', 'соус', 'кетчуп', 'майонез', 'гірчиц', 'приправ', 'спеці', 'перець чорн', 'перець мелен', 'каша', 'пластівц', 'мюслі', 'гранол', 'вівсян', 'консерв', 'горошок', 'кукурудза консерв', 'квасол', 'нут', 'сочевиц', 'мед', 'варення', 'джем', 'повидл', 'паста томатн', 'томатна паста', 'бульйон', 'суп', 'пюре картопл', 'дріжджі', 'розпушувач', 'ванілін', 'крохмал', 'желатин', 'сода харчов', 'хумус', 'тахін', 'пластівці', 'сухий сніданок', 'кус-кус', 'булгур', 'кіноа', 'аджика', 'хрін', 'лечо'] },
  { type: 'home_holiday', stems: ['прикрас', 'гірлянд', 'ялинк', 'ялинков', 'свічк', 'тарілк', 'чашк', 'келих', 'склянк', 'сковород', 'каструл', 'форма для', 'контейнер', 'ємніст', 'органайзер', 'рушник', 'плед', 'подушк', 'ковдр', 'лампа', 'підвіск', 'коробка', 'пакет подарунков', 'новорічн', 'різдвян', 'фігурка', 'куля', 'батарейк', 'посуд', 'ніж', 'виделк', 'ложк', 'кружк', 'миск', 'салатник', 'ваза', 'рамк', 'книга', 'зошит', 'ручк', 'олівц', 'серветк', 'скатертин', 'килим', 'шторк', 'вішалк', 'кошик', 'декор', 'наліпк', 'бант', 'стрічк', 'мішура', 'хлопавк', 'бенгальськ', 'феєрверк', 'термос', 'пляшк', 'лоток', 'дошка', 'терк', 'друшляк', 'чайник', 'ліхтар', 'годинник', 'парасол'] },
  // Lower-priority catch-alls for frequent head words seen in real titles.
  { type: 'alcohol', words: ['гор', 'мескаль', 'соджу', 'саке', 'чача'] },
  { type: 'sweets_snacks', words: ['цук', 'шок'] },
  { type: 'meat_fish', words: ['ковб', 'грудинка', 'свиняча', 'яловича', 'куряча'] },
  { type: 'baby', stems: ['пустушк', 'соска', 'брязкальц', 'прорізувач', 'пляшечк', 'дитяча', 'дитячий'] },
  { type: 'personal_care', stems: ['маска', 'сироватк', 'пилка', 'презерватив', 'бальзам', 'добавка', 'вітамін', 'щітка зубн', 'зубна щітка', 'гель', 'спрей', 'кондиціонер', 'пінцет', 'шампунь'] },
  { type: 'home_holiday', stems: ['аромасвічк', 'лопатк', 'ківш', 'ополоник', 'щипці', 'кришк', 'форма', 'підставк', 'полиц', 'відро', 'ящик', 'диспенсер', 'дозатор', 'мильниц', 'йоржик', 'йоршик', 'термочашк', 'піал', 'ножиці', 'сумк', 'брелок', 'комікс', 'щітка', 'банка', 'мішок', 'блок', 'палички', 'набір посуду', 'фарба'] },
  { type: 'grocery', stems: ['перець', 'паста', 'заправк', 'сніданок', 'насін', 'кукурудз', 'тісто', 'піца', 'салат', 'дієтичн'] },
];

const words = (title: string) =>
  fixHomoglyphs(title).toLowerCase().match(/[\p{L}'’/-]+/gu) ?? [];

// Only zakaz.ua slugs describe the product; ATB's are promo campaign names
// ("Christmas_baskets" holds noodles), so they are ignored.
export const ZAKAZ_SLUG = /-(novus|metro|auchan)$/;

function byCategory(category: string | null | undefined): ProductType | null {
  if (!category || !ZAKAZ_SLUG.test(category)) return null;
  const tokens = category.toLowerCase().replace('chicken-eggs', 'eggs').split(/[-_]/);
  for (const token of tokens) {
    for (const [type, keys] of CATEGORY_WORDS) {
      if (keys.includes(token)) return type;
    }
  }
  return null;
}

function byTitle(title: string): ProductType | null {
  const text = fixHomoglyphs(title).toLowerCase();
  for (const word of words(title)) {
    for (const rule of TITLE_RULES) {
      const hit =
        rule.words?.includes(word) ||
        rule.stems?.some((stem) =>
          stem.includes(' ') ? text.includes(stem) && text.indexOf(stem) === text.indexOf(word) : word.startsWith(stem),
        );
      if (hit && (!rule.when || rule.when.test(text))) return rule.type;
    }
  }
  return null;
}

/** Top-level type of a product from its retailer category and title. */
export function classifyProduct(
  title: string,
  category?: string | null,
): ProductType {
  // "Джин безалкогольний": the qualifier outranks the head word.
  if (/безалк|б\/а(?!\p{L})/iu.test(title)) return 'drinks';
  return byCategory(category) ?? byTitle(title) ?? 'other';
}
