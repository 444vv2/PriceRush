# PriceRush Lviv

Агрегатор цін та акцій супермаркетів Львова. Користувач обирає продукт і одразу бачить,
скільки він коштує в різних мережах міста, а також перегляд всіх нових знижок конкретного
супермаркету. Портфоліо-проєкт, що демонструє роботу з чергами повідомлень (Kafka),
GraphQL API, ETL-пайплайном нормалізації різнорідних даних та розподіленою архітектурою
збору даних із десятків зовнішніх джерел.

> Назва робоча — заміни на свою, якщо хочеш.

## Стек

**Frontend:** Next.js, TypeScript, Apollo Client, TailwindCSS, Recharts
**Backend:** NestJS, GraphQL (code-first, Apollo Server), TypeScript, Drizzle ORM
**Бази даних:** PostgreSQL (+ розширення `pg_trgm` для нечіткого пошуку і метчингу товарів)
**Черги:** Apache Kafka (`collect-requests`, `raw-prices`, `price-events`)
**Інфраструктура:** Redis (розподілені локи, кеш, Pub/Sub міст для GraphQL Subscriptions), Docker Compose
**Auth:** OAuth 2.0 (Google/GitHub, через Passport) → власний JWT + Refresh Token для сесії (REST), решта публічного API — GraphQL

## Технології, які варто ще обрати

Нижче — місця, де є кілька розумних варіантів. У файлах архітектури/контрактів я взяв
рекомендований варіант за замовчуванням (позначено **★**), скажи, якщо хочеш замінити.

| Що | Варіанти | Рекомендація |
|---|---|---|
| Повнотекстовий пошук товарів | Postgres `pg_trgm` **★** / Meilisearch / Elasticsearch | pg_trgm вистачить для MVP, менше інфраструктури |
| Формат повідомлень Kafka | Plain JSON **★** / Avro + Schema Registry | JSON простіше для портфоліо, Avro — якщо хочеш показати schema evolution |
| Антибот-шар для Сільпо (Cloudflare) | Playwright headless-браузер **★** / готовий сервіс типу ScrapingBee | Playwright — показує реальну інженерну складність |
| Спостережуваність | Без метрик / Prometheus + Grafana **★** / OpenTelemetry tracing | Prometheus+Grafana — гарно виглядає в портфоліо, помірна складність |
| Тестування | Jest + Supertest **★** / + Testcontainers для інтеграційних тестів з реальним Postgres/Kafka | Testcontainers — плюс, якщо є час |
| Продакшн-деплой | Docker Compose на одному VPS **★** / Kubernetes | Kubernetes для цього обсягу — оверкіл |

## Джерела даних

Детальний розбір інтеграцій з мережами (Сільпо, АТБ, Zakaz.ua-екосистема — Ашан/Metro/Novus,
Рукавичка, Glovo як агрегатор-фолбек) — у розділі 3 [ARCHITECTURE.md](ARCHITECTURE.md).

## Статус проєкту

🚧 На етапі проєктування. Поточна фаза: **Фаза 0 — Архітектура та контракти**

## План розробки

- [x] **Фаза 0 — Архітектура**: монорепо, docker-compose, CI skeleton, ARCHITECTURE.md, GraphQL/REST контракти
- [ ] **Фаза 1 — Auth + базова GraphQL-схема**: Google/GitHub OAuth (Passport) → власний JWT, `Store`/`Product`/`Price` типи, seed магазинів Львова
- [ ] **Фаза 2 — Перший collector**: інтеграція з `stores-api.zakaz.ua` (Ашан/Metro/Novus), запис у Postgres напряму (без Kafka) для перевірки гіпотези
- [ ] **Фаза 3 — Kafka pipeline**: `collect-requests` → collector → `raw-prices` → normalizer (pg_trgm matching) → `price-events`
- [ ] **Фаза 4 — Ще collectors**: Сільпо (GraphQL + Playwright для токена), АТБ, Рукавичка
- [ ] **Фаза 5 — Realtime**: GraphQL Subscriptions, сторінка порівняння цін, стрічка знижок магазину
- [ ] **Фаза 6 — Price Alerts**: підписка на продукт/цільову ціну, Notifier у Telegram
- [ ] **Фаза 7 — Тести, деплой**: unit/e2e тести, CI/CD, продакшн

Детальна архітектура: [`ARCHITECTURE.md`](ARCHITECTURE.md)
GraphQL-контракт (основний API): [`schema.graphql`](schema.graphql)
REST-контракт (Auth): [`api_contract.yaml`](api_contract.yaml)

## Локальний запуск

```bash
# 1. Інфраструктура (Postgres, Redis, Kafka, Zookeeper)
docker compose up -d postgres redis kafka zookeeper

# 2. Backend
cd apps/api
cp .env.example .env
npm install
npx drizzle-kit migrate
npm run dev

# 3. Frontend
cd apps/web
npm install
npm run dev
```

## Структура репозиторію

```
/apps
  /web          — Next.js: пошук продукту, порівняння цін, стрічка знижок магазину
  /api          — NestJS: Auth (REST), GraphQL API, Scheduler, WS Gateway для subscriptions
  /collector    — по одному адаптеру на мережу (SilpoAdapter, ZakazAdapter, AtbAdapter, RukavychkaAdapter, GlovoAdapter)
  /normalizer   — матчинг сирих товарів у канонічні Product (pg_trgm / EAN)
  /notifier     — консюмер price-events, Telegram-сповіщення про падіння ціни
/packages
  /shared-types — спільні TS-типи (події Kafka, DTO) між api/collector/normalizer/notifier
docker-compose.yml
ARCHITECTURE.md
schema.graphql
api_contract.yaml
```