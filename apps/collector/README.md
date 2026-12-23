# Collector

Збирає акційні товари із сайтів мереж і публікує їх у Kafka `raw-prices`. Запускається запитом із топіка `collect-requests`. Місце сервісу в системі описано в [ARCHITECTURE.md](../../docs/ARCHITECTURE.md).

## Джерела

| Мережа | `retailerId` | Звідки | Краулер | Штрихкод | Дата кінця акції |
|---|---|---|---|---|---|
| Novus, Metro, Ашан | `zakaz` | JSON `stores-api.zakaz.ua` | `HttpCrawler` | так | так |
| АТБ | `atb` | HTML `atbmarket.com/promo` | `CheerioCrawler` | ні | частково |
| Рукавичка | `rukavychka` | HTML `market.rukavychka.ua/specials` | `CheerioCrawler` | ні, коди товарів внутрішні | ні |
| Близенько | `blyzenko` | JSON WordPress `blyzenko.ua` | `HttpCrawler` | ні | так |
| Сільпо | `silpo` | HTML `silpo.ua/offers` | `PlaywrightCrawler` | ні | ні |

Збираються лише акції, а не весь асортимент. Для zakaz.ua береться один магазин на мережу: його id записано в `zakaz-api.client.ts`.

Спільні налаштування краулерів у `src/crawling/crawler-defaults.ts`: до 60 запитів на хвилину, 3 одночасно, 3 повтори.

## Перевірити збір

Команда збирає мережу з живого сайту й друкує підсумок. У Kafka й базу нічого не пише.

```powershell
npm run collect:dry-run -w collector -- rukavychka
```

Для zakaz.ua можна вказати мережу:

```powershell
npm run collect:dry-run -w collector -- zakaz METRO
```

## Додати мережу

Зразок — тека `src/rukavychka/`.

1. **Fetcher** завантажує сторінки. Перша сторінка визначає їх кількість, решта одразу стає в чергу.
   - є JSON → `HttpCrawler`
   - сайт віддає HTML звичайним запитом → `CheerioCrawler`
   - сайт відповідає 403 або вимагає браузер → `PlaywrightCrawler`
2. **Parser** перетворює HTML чи JSON на товари. Це чиста функція **без імпорту `crawlee`**: jest не вантажить ESM-пакети.
3. **Row mapper** перетворює товар на `RawPriceMessage`. Ціни рядком із двома знаками, `oldPrice` лише коли є основна ціна, штрихкод лише після `isRealBarcode`.
4. **Тест парсера** на свіжому зразку з живого сайту.
5. **Реєстрація:**
   - `src/collectors/collectors.module.ts` (`RETAILER_COLLECTORS`)
   - `src/dry-run-collect.ts`
   - `IMPLEMENTED_RETAILERS` у `apps/api/src/scheduler/scheduler.service.ts`
   - рядок мережі в `apps/api/src/db/seed.ts`
   - логотип у `apps/web/src/features/stores/chains.ts` і `apps/web/public/logos`
   - домен фото в `images.remotePatterns` у `apps/web/next.config.ts`
6. Перевірте командою `collect:dry-run`.

Crawlee 4 — ESM-пакет, а collector збирається в CommonJS, тому потрібен Node.js 24. Під `tsx` `PlaywrightCrawler` не працює: запускайте зібраний код.
