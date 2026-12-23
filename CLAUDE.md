# PriceRush — робочий CLAUDE.md

Порівняння цін у супермаркетах Львова (АТБ, Сільпо, Рукавичка, Близенько, Novus/Metro/Auchan через zakaz.ua).
npm-workspaces монорепо, TypeScript скрізь. Event-driven пайплайн: **api (cron) → Kafka → collector → Kafka → normalizer → Postgres + Kafka/Redis → api (GraphQL WS) / notifier (Telegram)**.

Детальна архітектура й контракти: `docs/ARСHITECTURE.MD` (у назві **кирилична «С»**), `docs/api_contract.yaml`, `docs/schema.graphql`, `EE.MD`.

## Структура

| Шлях | Що це | Запуск |
|---|---|---|
| `apps/api` | NestJS: GraphQL (Apollo, code-first → `src/schema.gql` генерується), REST `/auth/*`, `/uploads/*`, JWT + Google/GitHub OAuth, cron-scheduler, Kafka producer, Redis subscriber → GraphQL subscriptions. Порт **3001** | `npm run dev -w api` |
| `apps/collector` | NestJS standalone: consumer `collect-requests` → `CollectorDispatcherService` → адаптер мережі (`RETAILER_COLLECTORS` у `src/retailers/`) → producer `raw-prices`. Збір через **Crawlee 4** | `npm run dev -w collector`; живий прогін без Kafka: `npm run collect:dry-run -w collector -- <atb\|rukavychka\|blyzenko\|silpo\|zakaz> [CHAIN]` |
| `apps/normalizer` | Plain Node-скрипт (не Nest, хоч є `app.module.ts`): consumer `raw-prices` → матчинг товару → `prices` → Kafka `price-events` + Redis `prices:updates` | `npm start -w normalizer` (tsx) |
| `apps/notifier` | NestJS: Telegram-бот (`/start <token>` прив'язка акаунта), розсилка знижок по `favorites`. Порт 3004 | `npm run dev -w notifier` |
| `apps/web` | Next.js 16 App Router (Turbopack), React 19, Tailwind, Zustand, `graphql-request`, graphql-ws. Код по фічах у `src/features/*` | `npm run dev -w my-app` (пакет так і названий) |
| `packages/shared-types` | Drizzle-схема БД (`schema.ts`), Kafka-топіки/повідомлення, Redis-канали, `isRealBarcode`. Імпорт як `@pricerush/shared-types` | збирається в `dist/` через `prebuild` api/collector/normalizer |
| `apps/api/drizzle` | SQL-міграції (0000–0009) + snapshots — **єдине місце міграцій** для всієї БД | `drizzle.config.ts` в api |
| `infra/postgres/init` | порожня (bind-mount у compose); `pg_trgm` створює міграція `0000` | |

Інфра: `docker compose up -d` — postgres:16, redis:7, zookeeper + cp-kafka 7.6.1 (host `localhost:9092`, internal `kafka:29092`), kafka-ui `:8080`. Сидинг магазинів: `npm run db:seed -w api` (без нього normalizer падає з `Store with chain=... not found`).

### Потоки даних (перевірено по коду)

| Канал | Продюсер | Споживач | Ключ / payload |
|---|---|---|---|
| Kafka `collect-requests` | api `SchedulerService` (cron кожні 12 год, мережі зі списку `IMPLEMENTED_RETAILERS`) | collector | `${retailerId}:${storeChain}`, `CollectRequestMessage` |
| Kafka `raw-prices` | collector | normalizer (`normalizer-group`, `fromBeginning: true`) | `${storeChain}:${barcode ?? rawName}`, `RawPriceMessage` |
| Kafka `price-events` | normalizer `kafka/producer.ts` | **ніхто** (notifier ще не підписаний) | `${storeId}:${productId}`, `PriceEventMessage` |
| Redis pub/sub `prices:updates` | normalizer `redis/publisher.ts` | api `RedisSubscriberService` → `pubSub` `priceUpdated` / `storeDiscountAdded`, інвалідація `cache:top-discounts:<storeId>` | `PriceUpdatePubSubPayload` |
| GraphQL WS (`graphql-ws`) | api `PricesResolver` `@Subscription` | web `usePriceComparison` | |

Тип і бренд товару (normalizer): `classification/product-type.ts` відносить товар до одного з `PRODUCT_TYPES` (shared-types) за категорією zakaz або першим словом назви; бренд — `trademark` від zakaz або пошук у реєстрі `brands` цілими словами (`matching/brand-registry.ts`). Для наявних товарів: `npm run backfill:types -w normalizer`. Сторінка магазину фільтрує через `storeDiscounts(filter)` + `storeFacets` (API), фільтри живуть в URL.

Матчинг товару (normalizer `matching/product-matcher.ts`): alias мережі → barcode (лише `isRealBarcode`) → `normalizedKey` (бренд + вага + ключові слова) → pg_trgm `similarity > 0.5` з фільтром ваги → створення нового товару + alias. Ціна пишеться лише коли `detectPriceDiff` бачить зміну.

## Граф модулів

```mermaid
flowchart LR
  web[apps/web] -->|GraphQL + REST /auth| api[apps/api]
  web -.->|graphql-ws| api
  api -->|collect-requests| K1((Kafka))
  K1 --> col[apps/collector]
  col -->|Crawlee: Cheerio / Playwright / JSON| ext[(Сайти мереж, zakaz.ua)]
  col -->|raw-prices| K2((Kafka))
  K2 --> norm[apps/normalizer]
  norm --> pg[(Postgres)]
  norm -->|price-events| K3((Kafka))
  K3 -. не підключено .-> notif[apps/notifier]
  norm -->|prices:updates| rd[(Redis)]
  rd --> api
  api --> pg
  notif --> pg
  notif --> tg[Telegram]
  st[packages/shared-types] --- api & col & norm & notif
```

## Стан робіт (на 2026-12-22, гілка `feat/new-collectors-html-parse`)

**Зроблено:** auth (JWT/refresh, Google, GitHub, аватари), GraphQL: stores/products/prices/cart/favorites/price-history + subscriptions; 5 колекторів (zakaz, atb, rukavychka, blyzenko, silpo) з тестами парсерів; normalizer з каскадним матчингом і тестами; Redis-міст для realtime; Telegram-прив'язка (api генерує токен `POST /auth/telegram/link`, notifier обробляє `/start`); web: каталог, пошук, сторінка товару з порівнянням, кошик-оптимізатор, магазини, обране, акаунт.

**Недороблено:**
- notifier **не має Kafka consumer** для `price-events` — `ProductNotificationService.notifyFavoriteDiscount` ніде не викликається. Також немає deps `kafkajs`, `drizzle-orm`, `pg`, `dotenv`, `@pricerush/shared-types` у його `package.json` (працює лише через hoisting з кореня) і немає `prebuild` для shared-types.
- notifier: `TELEGRAM_BOT_TOKEN` / `TELEGRAM_BOT_USERNAME` порожні (у `apps/notifier/.env` і в `apps/api/.env`) → бот у inert-режимі, а посилання прив'язки виходить без імені бота.
- Таблиця `price_alerts` (`targetPrice`, `notifyOnAnyDrop`) є в схемі, але **ніде не використовується**: ні API, ні notifier. Notifier зараз шле по `favorites`.
- ATB: немає штрихкоду (TODO у `atb-row-mapper.ts`, потрібна сторінка товару).
- Генерація Telegram-токена продубльована в `api/auth.service.ts` і `notifier/telegram-link.service.ts`.

**Відсутнє:** CI (`.github/` нема), Dockerfile для apps (compose піднімає лише інфру), тести в api і web (у Nest-аппах скрипт `test:e2e` посилається на неіснуючий `test/`), dead-letter/ретраї в normalizer (помилка = `throw` → consumer крутить те саме повідомлення), main на GitHub містить лише initial commit — уся робота в feature-гілках і незакомічених змінах.

## Правила для мене

- Схема БД — тільки в `packages/shared-types/schema.ts`; міграції генерувати з `apps/api` (`npx drizzle-kit generate`), не руками. Після зміни shared-types — перезібрати (`npm run build -w @pricerush/shared-types`), бо апи імпортують `dist/`.
- Новий колектор = папка `apps/collector/src/<retailer>/` за зразком `rukavychka/`: fetcher (краулер Crawlee з `crawlerDefaults()` з `src/crawling/`) → parser (чиста функція HTML/JSON → товари, **без імпорту crawlee**, бо jest не вантажить ESM) → row-mapper `toRawPriceMessage` + реєстрація в `RETAILER_COLLECTORS`, `IMPLEMENTED_RETAILERS` у scheduler, запис у seed і в `dry-run-collect.ts`. Парсер покривати `*.spec.ts` на **свіжому** зразку з живого сайту.
- Вибір краулера: є JSON API → `HttpCrawler` (zakaz, Близенько); HTML віддається простим HTTP → `CheerioCrawler` (АТБ, Рукавичка); Cloudflare/403 → `PlaywrightCrawler` (Сільпо). Пагінація: перша сторінка читає кількість (`lastPageNumber`) і ставить решту в чергу одразу.
- Crawlee 4 — ESM-only; collector (CommonJS) вантажить його через нативний `require(esm)` Node 24. Під `tsx` `PlaywrightCrawler` ламається (`import.meta.resolve`), тому скрипти з краулерами запускати зі зібраного `dist/`.
- Нові Kafka-топіки/канали — константами в shared-types (`KAFKA_TOPICS`, `REDIS_CHANNELS`), не рядками.
- `apps/api/src/schema.gql` генерується — не редагувати вручну.
- Тести: `npm test -w <app>` (jest). Перевірка типів: `npx tsc --noEmit -p apps/<app>/tsconfig.json`.
- `.env` файли не комітити й не цитувати значення.
- Windows + PowerShell; шлях проєкту з кирилицею — у скриптах брати шлях аргументом.
- Мова коду — англійська, коментарі/логи/UI-тексти — українська (як уже в коді).

## Корисні скіли

`engineering:code-review` / `ponytail-review` — перед комітом; `engineering:testing-strategy` — для api/web тестів; `engineering:system-design` / `architecture` — для notifier/price_alerts; `engineering:tech-debt` — аудит; `run` — підняти й перевірити застосунок. Graphify MCP (`444vv2/PriceRush`) індексує лише default-гілку `main` (Free plan).
