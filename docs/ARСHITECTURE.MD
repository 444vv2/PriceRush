PriceRush Lviv — Architecture

1. Overview

PriceRush Lviv — SaaS для порівняння цін і моніторингу акцій у супермаркетах Львова.
Користувач шукає продукт і бачить актуальну ціну в кожній мережі, яка його продає,
а також може переглянути всі поточні знижки конкретного супермаркету та підписатись на
падіння ціни обраного товару.

Головна інженерна складність тут не CRUD, а ETL: десятки неофіційних джерел даних із
різними форматами, регулярна деградація парсерів через антибот-захист і потреба зіставляти
той самий товар, який у різних мережах названий по-різному ("Кока-Кола 0.5л ПЕТ" в АТБ і
"Напій Coca-Cola 500мл" в Сільпо — одна сутність).

2. Services and their responsibilities

| Service | Technology | Responsibility |
|---|---|---|
| web | Next.js | UI: пошук товару, таблиця порівняння цін, стрічка знижок магазину, графік історії ціни, керування алертами |
| api | NestJS + GraphQL | Auth (OAuth 2.0 через Passport + власний JWT, REST), GraphQL Query/Mutation/Subscription, scheduler (cron), WebSocket Gateway для subscriptions |
| collector | Node.js (NestJS standalone), по адаптеру на мережу | Забирає сирі дані з джерела (REST/GraphQL/скрейпінг), публікує в Kafka `raw-prices` |
| normalizer | Node.js (NestJS standalone) | Консюмер `raw-prices`, нормалізація тексту, метчинг товару, запис у Postgres, публікація `price-events` |
| notifier | Node.js (NestJS standalone) | Консюмер `price-events`, фільтрує по алертах користувачів, шле Telegram-сповіщення |
| postgres | PostgreSQL 16 (+ pg_trgm) | Реляційні дані: users, stores, products, price-history |
| redis | Redis 7 | Розподілені локи планувальника, кеш топових знижок, Pub/Sub-міст для realtime, telegram link-токени |
| kafka | Apache Kafka 3 | Топіки `collect-requests`, `raw-prices`, `price-events` |

3. Джерела даних

Прямий доступ до офіційних B2C API в українському продуктовому рітейлі майже відсутній —
мережі захищають дані від автоматизованого демпінгу. Тому кожна мережа має власний адаптер
у `collector`, зібраний за наступною стратегією.

| Мережа | Метод інтеграції | Ключові деталі |
|---|---|---|
| Ашан, Metro, Novus | REST `stores-api.zakaz.ua` | `store_id` + `vendor_code`/штрихкод на запит; дані первинні завдяки B2B-синхронізації мереж з Zakaz.ua (JSONL-вивантаження асортименту з ERP) |
| Сільпо (Fozzy Group) | REST/GraphQL `api.catalog.ecom.silpo.ua`, `graphql.silpo.ua` | Фільтрація по `filialId` (магазин у Львові); захист Cloudflare — Bearer-токен генерується раз на ~12 год через headless-браузер (Playwright + Xvfb), далі швидкі HTTP-запити з цим токеном |
| АТБ-Маркет | Reverse-engineered XHR/GraphQL (інтеграція з Multisearch.io) | Тижневі акційні категорії ("7 днів", "Суперціна" тощо); частина промо-цін діє лише з конкретними банківськими картками — це потрібно позначати окремим прапорцем, а не як звичайну знижку |
| Рукавичка | REST WooCommerce `/wp-json/wc/v3/products` (якщо відкритий) або скрейпінг HTML | Регіональна мережа на стандартній CMS, тому інтеграція простіша за національних гравців |
| Glovo (фолбек-агрегатор) | REST `api.glovoapp.com/v4` | Discovery магазинів по GPS + категорії `groceries_4`, далі `storeId`/`addressId` з SSR-гідратації (`__NEXT_DATA__`), рекурсивний обхід каталогу. Один адаптер покриває одразу кілька мереж, але ціни можуть містити націнку агрегатора — використовувати як джерело факту акції, не як точну ціну |

Допоміжно (стретч-ціль, не в MVP): збагачення карток товару через Listex.info за штрихкодом
(уніфікована назва, фото, склад) та парсинг агрегаторів на кшталт GoToShop для швидкого
наповнення бази акціями без повного сканування каталогів.

4. Data flow

1. **Scheduler (api, cron)** — для кожної мережі за власним розкладом (наприклад, АТБ оновлює
   каталог щосереди о 00:00, інші — раз на кілька годин) перевіряє, чи настав час нового
   збору → ставить `SET NX PX` лок у Redis (`collector:lock:{retailerId}`) → якщо лок
   встановлено успішно, публікує повідомлення в Kafka `collect-requests`.

2. **Collector** consumes `collect-requests` → відповідний адаптер тягне дані з джерела
   (пагінація по каталогу, за потреби — headless-браузер для проходження антибот-перевірки)
   → публікує сирі позиції батчами в Kafka `raw-prices` → знімає Redis-лок.

3. **Normalizer** consumes `raw-prices` → нормалізує текст (нижній регістр, стоп-слова,
   уніфікація одиниць виміру) → шукає канонічний `Product`:
   - якщо є штрихкод — точний метчинг по ньому (найвища точність);
   - інакше — нечіткий пошук через `pg_trgm` (триграмна відстань) по `Product.name` і
     `ProductAlias.rawName`;
   - якщо збігу нема — створює нову позицію `Product` + `ProductAlias`.
   Записує/оновлює рядок у `prices`, і якщо ціна змінилась відносно попереднього
   значення — публікує подію в Kafka `price-events` (`price_updated` або `price_dropped`).

4. **API (GraphQL Subscription)** — Collector/Normalizer і api-процес — окремі сервіси, тож
   normalizer не може напряму штовхати дані в WebSocket-з'єднання, які тримає api. Міст між
   ними — Redis Pub/Sub канал `prices:updates`: normalizer публікує туди після кожного запису
   в Postgres, api підписаний на цей канал і розсилає подію `priceUpdated` клієнтам, які
   підписані на відповідний `productId`.

5. **Notifier** (окремий процес, консюмер `price-events`) — спрацьовує, коли є знижка від
   основної ціни (одну пропозицію надсилає один раз), знаходить `PriceAlert`-и користувачів на цей продукт,
   перевіряє поріг (`targetPrice` або `notifyOnAnyDrop`) і шле повідомлення в Telegram на
   збережений `chatId` (флоу прив'язки бота — як у п.7).

5. Auth flow (OAuth 2.0 + власний JWT)

Логін лише через Google/GitHub (без власного пароля) — менше поверхні для атак і не треба
робити password reset. OAuth відповідає за питання "хто ти", а видача сесії — власна.

1. Клієнт → `GET /auth/google` (або `/auth/github`) → api редіректить на consent screen
   провайдера (`passport-google-oauth20` / `passport-github2`).
2. Провайдер редіректить назад на `/auth/google/callback` з `code`.
3. Api обмінює `code` на профіль користувача (email, providerId, avatar) → шукає `User` за
   парою `(provider, providerAccountId)`; якщо немає — створює.
4. Api видає власний `accessToken` (JWT, короткий TTL) + `refreshToken` (httpOnly cookie,
   довгий TTL) — так само, як було б з паролем. **Далі вся система (Guards, Bearer у
   GraphQL, `myAlerts`, тощо) не знає і не дбає про те, що логін був через OAuth** — працює
   з тим самим JWT, що й будь-який інший флоу автентифікації.
5. Refresh — той самий `/auth/refresh` за refresh-cookie, що й у REST-контракті.

Один користувач може мати кілька прив'язаних OAuth-акаунтів (Google і GitHub одночасно) —
для цього окрема таблиця `oauth_accounts`, а не поля прямо в `users`.

6. Схема бази даних

PostgreSQL (Drizzle ORM, `drizzle-orm/pg-core`)

```ts
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  telegramChatId: text('telegram_chat_id'), // заповнюється після /start в боті
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const oauthAccounts = pgTable('oauth_accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id),
  provider: text('provider').notNull(), // "google" | "github"
  providerAccountId: text('provider_account_id').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  uniqProviderAccount: unique().on(t.provider, t.providerAccountId),
}));

export const stores = pgTable('stores', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(), // "Сільпо на Личаківській"
  chain: text('chain').notNull(), // SILPO | ATB | AUCHAN | METRO | NOVUS | RUKAVYCHKA
  city: text('city').notNull().default('Львів'),
  address: text('address'),
  externalStoreId: text('external_store_id').notNull(), // filialId / store_id у джерелі
});

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  canonicalName: text('canonical_name').notNull(),
  brand: text('brand'),
  category: text('category'),
  barcode: text('barcode').unique(),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  nameTrgmIdx: index('product_name_trgm_idx').using('gin', sql`${t.canonicalName} gin_trgm_ops`),
}));

export const productAliases = pgTable('product_aliases', {
  id: uuid('id').primaryKey().defaultRandom(),
  rawName: text('raw_name').notNull(), // назва, як вона прийшла з джерела
  productId: uuid('product_id').notNull().references(() => products.id),
  storeChain: text('store_chain').notNull(),
});

export const prices = pgTable('prices', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id').notNull().references(() => products.id),
  storeId: uuid('store_id').notNull().references(() => stores.id),
  price: numeric('price').notNull(),
  oldPrice: numeric('old_price'),
  discountPercent: numeric('discount_percent'),
  isPromo: boolean('is_promo').notNull().default(false),
  cardRestricted: boolean('card_restricted').notNull().default(false), // акція лише з конкретною карткою
  collectedAt: timestamp('collected_at').defaultNow().notNull(),
}, (t) => ({
  productStoreTimeIdx: index('price_product_store_time_idx').on(t.productId, t.storeId, t.collectedAt),
}));

export const priceAlerts = pgTable('price_alerts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  targetPrice: numeric('target_price'),
  notifyOnAnyDrop: boolean('notify_on_any_drop').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

`CREATE EXTENSION IF NOT EXISTS pg_trgm;` — увімкнути окремою SQL-міграцією Drizzle Kit
(`drizzle-kit generate` не вміє розширення, тому пишеться руками в згенерованому файлі)
для GIN-індексу нечіткого пошуку по `products.canonical_name` і `product_aliases.raw_name`.

7. Kafka — топіки

| Topic | Producer | Consumer | Payload |
|---|---|---|---|
| `collect-requests` | api (scheduler) | collector | `{ retailerId, storeChain, storeExternalId }` |
| `raw-prices` | collector | normalizer | `{ storeChain, storeExternalId, rawName, price, oldPrice?, barcode?, category?, imageUrl?, sourceUrl?, scrapedAt }` |
| `price-events` | normalizer | notifier, api | `{ productId, storeId, price, oldPrice?, discountPercent?, changeType: "updated" \| "dropped" \| "restored" \| "unchanged" }` |

8. Redis — ключі

| Key | Призначення | TTL |
|---|---|---|
| `collector:lock:{retailerId}` | Лок, щоб не запускати повторний збір по одній мережі | залежить від циклу опитування мережі |
| `prices:updates` | Pub/Sub-канал, міст normalizer → api для GraphQL Subscriptions | — |
| `cache:top-discounts:{storeId}` | Кеш топових знижок магазину для швидкої віддачі | 15 хв |
| `telegram:link:{token}` → `userId` | Одноразовий токен прив'язки Telegram-бота | 10 хв |
| `session:refresh:{userId}` | Кеш refresh-сесії (опційно) | 7 днів |

9. Метчинг товарів (Normalizer)

| Метод | Опис | Точність |
|---|---|---|
| По штрихкоду (EAN/UPC) | Якщо джерело повертає штрихкод (Zakaz.ua, Listex) — використовується як первинний ключ | ~100% |
| Нормалізація + нечіткий пошук | Текст зводиться до нижнього регістру, прибираються стоп-слова, уніфікуються одиниці виміру ("гр"/"г" → грами) | 70–85% |
| Триграмна відстань (`pg_trgm`) | Порівняння рядків на рівні бази даних через GIN-індекс | 80–90% |
| Векторний пошук (стретч-ціль) | Embeddings для розуміння синонімів і контексту (напр. через pgvector) | 90–95% |

10. Антибот та стабільність збору

- Сесії з cookies зберігаються між запитами, щоб джерело сприймало трафік як звичайного
  користувача.
- User-Agent і TLS-відбиток ротуються; для джерел із Cloudflare (Сільпо) — headless-браузер
  (Playwright) виключно для проходження челенджа й отримання Bearer-токена/кук, далі —
  швидкий HTTP-клієнт із цими даними.
- На HTTP 429 — exponential backoff, за потреби — ротація проксі (datacenter/residential).
- Частота опитування підлаштована під реальні цикли оновлення мереж (наприклад, каталог
  АТБ оновлюється щосереди о 00:00) — щоб не бити по джерелу частіше, ніж потрібно, і
  зменшити ризик бану.

11. Ризики

- Неофіційні API можуть змінитися будь-коли — кожен адаптер потребує моніторингу
  (health-check по кількості зібраних позицій за прогін) і швидкого фіксу.
- Ціни з Glovo можуть містити приховану націнку — використовувати як індикатор наявності
  акції, а не як джерело точної ціни, якщо є пряма інтеграція з мережею.
