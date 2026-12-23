# Розробка

Перший запуск описано в [README](../README.md#швидкий-старт). Команди нижче виконуються з кореня репозиторію.

## Змінні оточення

У кожного сервісу свій файл `.env` у теці сервісу, рядки мають вигляд `ЗМІННА=значення`. Файли `.env` не комітяться.

| Змінна | Де | Обов'язкова | Для чого |
|---|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | корінь | ні, типово `pricerush` | Доступ до бази в Docker |
| `POSTGRES_PORT`, `REDIS_PORT`, `KAFKA_PORT`, `KAFKA_UI_PORT` | корінь | ні | Порти, якщо стандартні зайняті |
| `DATABASE_URL` | api, normalizer, notifier | так | Підключення до Postgres: `postgresql://<користувач>:<пароль>@localhost:5432/<база>` |
| `KAFKA_BROKERS` | api, collector, normalizer, notifier | ні, `localhost:9092` | Адреса Kafka |
| `REDIS_URL` або `REDIS_HOST` + `REDIS_PORT` | api, normalizer | ні, `localhost:6379` | Адреса Redis |
| `FRONTEND_URL` | api | так, без неї api не стартує | Адреса сайту для CORS і повернення після входу, локально `http://localhost:3000` |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | api | так | Підпис токенів. Два різні випадкові рядки |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | api | так | Вхід через Google. Адреса повернення локально: `http://localhost:3001/auth/google/callback` |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL` | api | так | Вхід через GitHub. Адреса повернення локально: `http://localhost:3001/auth/github/callback` |
| `TELEGRAM_BOT_TOKEN` | notifier | для сповіщень | Токен від @BotFather. Без нього бот мовчить |
| `TELEGRAM_BOT_USERNAME` | api, notifier | для сповіщень | Ім'я бота без `@`, з нього будується посилання |
| `TELEGRAM_BOT_NAME` | api, notifier | ні | Стара назва `TELEGRAM_BOT_USERNAME`, читається, якщо нової немає |
| `TELEGRAM_POLLING` | notifier | ні | `false` вимикає приймання `/start` |
| `NODE_ENV` | api | ні | `production` передає cookie лише через HTTPS |
| `NOTIFIER_PORT` | notifier | ні, `3004` | Порт сервісу |
| `NEXT_PUBLIC_API_URL` | web | ні, `http://localhost:3001` | Куди сайт передає запити з `/api/*`. Для `next build` задається під час збірки |
| `DEV_TUNNEL_HOST` | web | ні | Домен тунелю без `https://`, якому dev-сервер віддаватиме скрипти |

Випадковий рядок для JWT:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Якщо вхід через Google чи GitHub локально не потрібен, впишіть у їхні змінні будь-які непорожні значення: api запуститься, а працюватиме вхід із паролем.

Після зміни `.env` перезапустіть сервіс: режим `dev` стежить лише за кодом.

## Команди

| Задача | Команда |
|---|---|
| Запустити сервіс | `npm run dev -w <api\|collector\|normalizer\|notifier\|my-app>` |
| Тести | `npm test -w <api\|collector\|normalizer\|notifier>` |
| Перевірка типів | `npx tsc --noEmit -p apps/<сервіс>/tsconfig.json` |
| Перезібрати спільні типи | `npm run build -w @pricerush/shared-types` |
| Додати мережі й демо-товари | `npm run db:seed -w api` |
| Перевірити збір без запису | `npm run collect:dry-run -w collector -- <мережа>` |

Тестів для сайту ще немає. Скрипт `test:e2e` у сервісах не працює: він посилається на теку `test/`, якої немає.

## Сайт на телефоні

Телефон і комп'ютер мають бути в одній мережі. Адресу дізнайтеся з `ipconfig` (рядок IPv4) і відкрийте на телефоні `http://<адреса>:3000`. Працює все, крім входу через Google і GitHub: провайдер повертає на `localhost`, а на телефоні це сам телефон. Google до того ж не приймає адреси виду `http://192.168…`.

Щоб перевірити й цей вхід, є два шляхи.

**Android через USB.** Телефон відкриває `http://localhost:3000`, налаштування не змінюються. Потрібне ввімкнене налагодження USB.

```powershell
adb reverse tcp:3000 tcp:3000
```

```powershell
adb reverse tcp:3001 tcp:3001
```

**HTTPS-тунель на порт 3000** (cloudflared, ngrok). Поки він працює, сайт відкритий для всіх, хто знає адресу.

1. У `apps/api/.env`: `FRONTEND_URL=https://<домен>`, `GOOGLE_CALLBACK_URL=https://<домен>/api/auth/google/callback`, для GitHub так само.
2. У `apps/web/.env`: `DEV_TUNNEL_HOST=<домен>`.
3. Додайте ці адреси повернення в налаштуваннях застосунку Google і GitHub.
4. Перезапустіть api та web.

## Зміни в базі

1. Змініть `packages/shared-types/schema.ts`.
2. Перезберіть спільні типи: сервіси читають `dist/`, а не вихідний код.

   ```powershell
   npm run build -w @pricerush/shared-types
   ```

3. Згенеруйте міграцію. Вручну їх не пишемо.

   ```powershell
   npm exec -w api -- drizzle-kit generate
   ```

4. Перегляньте створений SQL і застосуйте його.

   ```powershell
   npm exec -w api -- drizzle-kit migrate
   ```

Закомітьте разом схему, SQL і теку `drizzle/meta`.

## Запустити збір вручну

Збір іде за розкладом о 00:00 і 12:00. Щоб не чекати, надішліть повідомлення в топік `collect-requests` через Kafka UI (<http://localhost:8080>, кнопка Produce Message). Мають працювати `collector` і `normalizer`.

```json
{ "retailerId": "zakaz", "storeChain": "NOVUS" }
```

| `retailerId` | `storeChain` |
|---|---|
| `zakaz` | `NOVUS`, `METRO`, `AUCHAN` |
| `atb` | `ATB` |
| `silpo` | `SILPO` |
| `rukavychka` | `RUKAVYCHKA` |
| `blyzenko` | `BLYZENKO` |

## Правила коду

- Код англійською, тексти для користувача українською.
- Назви топіків і каналів беруться з `shared-types`.
- `apps/api/src/schema.gql` генерується під час запуску api. Не редагуйте його, але комітьте.
- Нова функція чи виправлення йде окремою гілкою від `dev`, один коміт на одну зміну.

## Типові проблеми

| Що видно | Причина й рішення |
|---|---|
| `Cannot find module '@pricerush/shared-types'` | Не зібрано спільні типи: `npm run build -w @pricerush/shared-types` |
| `FRONTEND_URL must be the web app address` | У `apps/api/.env` немає `FRONTEND_URL` |
| `OAuth2Strategy requires a clientID option` | Порожні змінні Google або GitHub |
| `Store with chain=... not found` у normalizer | Не виконано `npm run db:seed -w api` |
| Ціни не з'являються | Перевірте, що працюють `collector` і `normalizer`, а в Kafka UI немає відставання в `raw-prices` |
| Сільпо не збирається | Немає браузера: `npx playwright install chromium` |
| Бот не відповідає на `/start` | Немає `TELEGRAM_BOT_TOKEN` або з цим токеном уже працює інший notifier: Telegram дозволяє лише один |
| Посилання веде не на того бота | `TELEGRAM_BOT_USERNAME` в `apps/api/.env` порожній або інший, ніж у notifier |
| `import.meta.resolve` у Playwright | Колектор запущено через `tsx`. Запускайте зібраний код, як це робить `collect:dry-run` |

**Не запускайте `backfill:types` на робочій базі без перевірки.** Скрипт перераховує не лише типи, а й бренди, і частину замінює на гірші. Деталі в [ROADMAP.md](ROADMAP.md).
