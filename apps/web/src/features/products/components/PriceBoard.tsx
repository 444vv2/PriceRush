import type { Price } from "@/features/catalog/types";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { cn } from "@/lib/cn";
import { discountOf, formatDay, formatDaysLeft, formatPrice } from "@/lib/format";

interface PriceBoardProps {
  /** Cheapest first. */
  prices: Price[];
  /** Names of the chains that do not sell the product now. */
  missingChains: string[];
  lastUpdatedStoreId: string | null;
}

export function PriceBoard({ prices, missingChains, lastUpdatedStoreId }: PriceBoardProps) {
  const lastChange = prices.map((entry) => entry.collectedAt).sort().at(-1);

  return (
    <section className="overflow-hidden rounded-xl bg-panel">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 px-4 py-4 sm:px-6">
        <h2 className="font-display text-xl font-semibold">Ціна в мережах, грн</h2>
        {lastChange && (
          <span className="text-muted">Остання зміна ціни {formatMoment(lastChange)}</span>
        )}
      </div>

      <ul>
        {prices.map((entry, index) => (
          <PriceBoardRow
            key={entry.store.id}
            entry={entry}
            isCheapest={index === 0}
            isJustUpdated={entry.store.id === lastUpdatedStoreId}
          />
        ))}
      </ul>

      {missingChains.length > 0 && (
        <p className="border-t border-line px-4 py-4 text-muted sm:px-6">
          Зараз немає: {missingChains.join(", ")}
        </p>
      )}
    </section>
  );
}

interface PriceBoardRowProps {
  entry: Price;
  isCheapest: boolean;
  isJustUpdated: boolean;
}

function PriceBoardRow({ entry, isCheapest, isJustUpdated }: PriceBoardRowProps) {
  const discount = discountOf(entry);

  return (
    <li
      className={cn(
        "grid min-h-20 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-t border-line px-4 py-4 transition-colors duration-500 sm:px-6",
        "md:grid-cols-[auto_minmax(0,1fr)_auto_9.5rem] md:gap-x-6",
        isCheapest && "bg-accent text-on-accent",
        isJustUpdated && "outline-3 -outline-offset-3 outline-ink",
      )}
    >
      <ChainLogo chain={entry.store.chain} name={entry.store.name} size="lg" />
      <span className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto">{termOf(entry)}</span>
      <div className="col-start-3 row-start-2 flex justify-end gap-3 text-right md:col-start-auto md:row-start-auto md:gap-6">
        {entry.oldPrice && (
          <s className={isCheapest ? undefined : "text-muted"}>{formatPrice(entry.oldPrice)}</s>
        )}
        {entry.bulkPrice ? (
          <span className="font-medium">
            {formatPrice(entry.bulkPrice)} від {entry.bulkMinQuantity} шт
          </span>
        ) : (
          discount !== null && <span className="min-w-11">−{discount}%</span>
        )}
      </div>
      <span className="col-start-3 row-start-1 text-right font-display text-3xl font-semibold md:col-start-auto md:row-start-auto md:text-4xl">
        {formatPrice(entry.price)}
      </span>
    </li>
  );
}

function termOf(entry: Price) {
  if (!entry.isPromo) return "Звичайна ціна";
  if (!entry.validUntil) return "Дату завершення мережа не вказує";
  const left = formatDaysLeft(entry.validUntil);
  return `${left[0].toUpperCase()}${left.slice(1)}, до ${formatDay(entry.validUntil)}`;
}

const formatMoment = (isoTime: string) => {
  const date = new Date(isoTime);
  const day = date.toLocaleDateString("uk-UA", { day: "numeric", month: "long" });
  const time = date.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
  return `${day} о ${time}`;
};
