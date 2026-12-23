# PriceRush

Порівняння цін і акцій у супермаркетах Львова: АТБ, Сільпо, Рукавичка, Близенько, Novus, Metro та Ашан.

Користувач шукає товар і бачить його ціну в кожній мережі, переглядає знижки окремого магазину, збирає кошик і порівнює його вартість, а також отримує в Telegram повідомлення про знижку на вибраний товар.

## Як це працює

```mermaid
flowchart LR
  web[web · Next.js] -->|GraphQL, REST| api[api · NestJS]
  api -->|collect-requests| col[collector]
  col -->|raw-prices| norm[normalizer]
  norm --> pg[(Postgres)]
  norm -->|price-events| notif[notifier]
  norm -->|Redis pub/sub| api
  api --> pg
  notif --> tg[Telegram]
```

`api` за розкладом просить зібрати ціни, `collector` забирає акції із сайтів мереж, `normalizer` упізнає товари й записує ціни, `notifier` надсилає сповіщення.

## Стек

| Частина | Технології |
|---|---|
| Сайт | Next.js 16, React 19, Tailwind 4, Zustand, graphql-request, graphql-ws |
| Бекенд | NestJS 11, GraphQL (Apollo, code-first), Drizzle ORM, Passport + JWT |
| Збір даних | Crawlee 4, Cheerio, Playwright |
| Дані | PostgreSQL 16 з `pg_trgm`, Kafka, Redis 7 |

## Швидкий старт

Потрібні **Node.js 24** і **Docker**. Команди виконуються з кореня репозиторію в PowerShell.

1. Встановіть залежності й зберіть спільний пакет: без нього решта сервісів не запуститься.

   ```powershell
   npm ci
   npm run build -w @pricerush/shared-types
   npx playwright install chromium
   ```

2. Створіть файли `.env` з прикладів і заповніть їх. Що означає кожна змінна, описано в [DEVELOPMENT.md](docs/DEVELOPMENT.md#змінні-оточення).

   ```powershell
   Get-ChildItem -Recurse -Force -Filter .env.example -Depth 2 | ForEach-Object { $target = $_.FullName -replace '\.example$'; if (-not (Test-Path $target)) { Copy-Item $_.FullName $target } }
   ```

3. Підніміть інфраструктуру, створіть таблиці й додайте мережі.

   ```powershell
   docker compose up -d
   npm exec -w api -- drizzle-kit migrate
   npm run db:seed -w api
   ```

4. Запустіть сервіси, кожен в окремому терміналі.

   ```powershell
   npm run dev -w api
   npm run dev -w collector
   npm run dev -w normalizer
   npm run dev -w notifier
   npm run dev -w my-app
   ```

Сайт відкриється на <http://localhost:3000>, GraphQL на <http://localhost:3001/graphql>, Kafka UI на <http://localhost:8080>.

Одразу після сидингу в базі є лише кілька демо-товарів. Справжні ціни з'являться після першого збору: він запускається о 00:00 і 12:00, або [вручну](docs/DEVELOPMENT.md#запустити-збір-вручну).

## Документація

| Документ | Про що |
|---|---|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Сервіси, потоки даних, база, матчинг товарів, сповіщення, вхід |
| [DEVELOPMENT.md](docs/DEVELOPMENT.md) | Змінні оточення, команди, міграції, тести, типові проблеми |
| [ROADMAP.md](docs/ROADMAP.md) | Чого бракує і над чим працювати далі |
| [Collector](apps/collector/README.md) | Джерела даних і як додати нову мережу |
| [api_contract.yaml](docs/api_contract.yaml) | REST: вхід, профіль, аватар, Telegram |
| [schema.gql](apps/api/src/schema.gql) | GraphQL-схема, генерується з коду |

## Структура

```
apps/
  api/          GraphQL, REST /auth, розклад збору, міграції бази
  collector/    збір акцій із сайтів мереж
  normalizer/   упізнавання товарів і запис цін
  notifier/     Telegram-бот і сповіщення
  web/          сайт (npm-пакет називається my-app)
packages/
  shared-types/ схема бази, повідомлення Kafka, канали Redis
docs/           документація
```
