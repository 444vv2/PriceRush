import type { Price } from "@/features/catalog/types";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { cn } from "@/lib/cn";
import { daysUntil, discountOf, formatDay, formatDaysLeft, formatPrice } from "@/lib/format";

// A full bar means three weeks or more, the span of the calendar on the main page.
const FULL_BAR_DAYS = 21;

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
    <section className="overflow-hidden rounded-[14px] bg-panel">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 px-4 py-4 sm:px-6">
        <h2 className="font-display text-[26px] font-semibold">Ціна в мережах, грн</h2>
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
          Зараз немає: {missingChains.join(", ")}.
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
        "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-t border-line px-4 py-4 transition-colors duration-500 sm:px-6",
        "md:grid-cols-[7.25rem_minmax(0,1fr)_7rem_11rem] md:gap-x-6",
        isCheapest && "bg-accent text-on-accent",
        isJustUpdated && "outline-3 -outline-offset-3 outline-ink",
      )}
    >
      <ChainLogo chain={entry.store.chain} name={entry.store.name} className="h-11 w-22 md:h-13 md:w-29" />
      <PromoTerm entry={entry} isCheapest={isCheapest} />
      <div className="text-right md:text-[17px]">
        {entry.oldPrice && (
          <s className={isCheapest ? undefined : "text-muted"}>{formatPrice(entry.oldPrice)}</s>
        )}
        {entry.bulkPrice ? (
          <>
            <span className="block font-display text-[22px] leading-tight font-semibold">
              {formatPrice(entry.bulkPrice)}
            </span>
            від {entry.bulkMinQuantity} шт
          </>
        ) : (
          discount !== null && (
            <span className="block font-display text-[22px] leading-tight font-semibold">−{discount}%</span>
          )
        )}
      </div>
      <span className="col-start-3 row-start-1 text-right font-display text-[40px] leading-none font-bold md:col-start-auto md:row-start-auto md:text-[52px]">
        {formatPrice(entry.price)}
      </span>
    </li>
  );
}

function PromoTerm({ entry, isCheapest }: { entry: Price; isCheapest: boolean }) {
  // On phones the term takes the second line, next to the old price.
  const className = "col-span-2 row-start-2 md:col-span-1 md:row-start-auto md:text-[17px]";

  if (!entry.isPromo) return <span className={className}>Звичайна ціна</span>;
  if (!entry.validUntil) {
    return <span className={className}>Дату завершення мережа не вказує</span>;
  }

  const days = daysUntil(entry.validUntil);
  const left = formatDaysLeft(entry.validUntil);
  return (
    <div className={className}>
      {left[0].toUpperCase() + left.slice(1)}, до {formatDay(entry.validUntil)}
      <div className={cn("mt-2 h-1.5 rounded-full", isCheapest ? "bg-on-accent/20" : "bg-line")}>
        <div
          className={cn("h-full min-w-1.5 rounded-full", isCheapest ? "bg-on-accent" : "bg-ink")}
          style={{ width: `${Math.min(100, (days / FULL_BAR_DAYS) * 100)}%` }}
        />
      </div>
    </div>
  );
}

const formatMoment = (isoTime: string) => {
  const date = new Date(isoTime);
  const day = date.toLocaleDateString("uk-UA", { day: "numeric", month: "long" });
  const time = date.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
  return `${day} о ${time}`;
};
