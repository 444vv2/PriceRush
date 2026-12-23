"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { StoreDiscountSort, StoreDiscountsFilter, StoreFacets } from "../api";
import { PRODUCT_TYPE_LABELS, byTypeOrder } from "../product-types";
import { PriceRangeSlider } from "./PriceRangeSlider";
import { BrandFilter } from "./BrandFilter";

const SEARCH_DELAY_MS = 300;

const SORT_LABELS: Record<StoreDiscountSort, string> = {
  DISCOUNT: "Найбільша знижка",
  PRICE_ASC: "Спершу дешевші",
  PRICE_DESC: "Спершу дорожчі",
  NAME: "За назвою",
};

const DISCOUNTS = [20, 30, 50];
// Fixed top of the price slider; the right end means "no upper limit".
const PRICE_SLIDER_MAX = 10_000;

interface FiltersProps {
  filter: StoreDiscountsFilter;
  update: (changes: Partial<StoreDiscountsFilter>) => void;
}

/** Search, sort and product type chips above the list. */
/** How many side-panel filters are set, for the mobile "Фільтри" button. */
export function countSideFilters(filter: StoreDiscountsFilter): number {
  return (
    (filter.minPrice != null || filter.maxPrice != null ? 1 : 0) +
    (filter.minDiscount ? 1 : 0) +
    (filter.endingSoon ? 1 : 0) +
    (filter.brands?.length ?? 0)
  );
}

export function StoreToolbar({
  filter,
  update,
  facets,
  onOpenFilters,
}: FiltersProps & { facets: StoreFacets | null; onOpenFilters: () => void }) {
  const sideCount = countSideFilters(filter);
  const [search, setSearch] = useState(filter.search ?? "");
  // Follow the URL when it changes from outside (reset, back button).
  const [urlSearch, setUrlSearch] = useState(filter.search);
  if (filter.search !== urlSearch) {
    setUrlSearch(filter.search);
    setSearch(filter.search ?? "");
  }

  // Query the API once typing pauses, not on every key.
  useEffect(() => {
    if (search === (filter.search ?? "")) return;
    const timer = setTimeout(() => update({ search }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search, filter.search, update]);

  const selected = new Set(filter.types ?? []);
  const toggleType = (type: string) =>
    update({
      types: selected.has(type)
        ? [...selected].filter((t) => t !== type)
        : [...selected, type],
    });

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Пошук у цьому магазині"
          className="min-h-11 flex-1 rounded-full border border-muted bg-board px-4 focus:outline-2 focus:outline-accent"
        />
        <div className="flex gap-2">
          <select
            value={filter.sort ?? "DISCOUNT"}
            onChange={(e) => update({ sort: e.target.value as StoreDiscountSort })}
            aria-label="Сортування"
            className="min-h-11 flex-1 rounded-full border border-muted bg-board px-4 focus:outline-2 focus:outline-accent sm:flex-none"
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenFilters}
            className="min-h-11 rounded-full border border-muted px-4 hover:border-accent lg:hidden"
          >
            Фільтри{sideCount > 0 && ` (${sideCount})`}
          </button>
        </div>
      </div>

      {facets && facets.types.length > 0 && (
        // One scrollable row on small screens, so the chips don't push the list down.
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-wrap lg:overflow-visible">
          {[...facets.types]
            .sort((a, b) => byTypeOrder(a.value, b.value))
            .map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => toggleType(t.value)}
                aria-pressed={selected.has(t.value)}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full border min-h-9 px-3.5 text-[15px] transition",
                  selected.has(t.value)
                    ? "border-accent bg-accent text-on-accent"
                    : "border-line text-ink hover:border-accent",
                )}
              >
                {PRODUCT_TYPE_LABELS[t.value] ?? t.value}
                <span className={selected.has(t.value) ? "ml-1 text-on-accent/70" : "ml-1 text-muted"}>
                  {t.count}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

/** Price, discount, ending soon and brand filters in the side column. */
export function StoreSideFilters({
  filter,
  update,
  facets,
  isActive,
  reset,
}: FiltersProps & { facets: StoreFacets | null; isActive: boolean; reset: () => void }) {
  const min = Number(facets?.minPrice ?? 0);
  // A store with nothing below the fixed top still needs a range to pick from.
  const max = min < PRICE_SLIDER_MAX ? PRICE_SLIDER_MAX : Number(facets?.maxPrice ?? 0);

  return (
    <div className="space-y-6">
      {facets && max > min && (
        <section className="space-y-2">
          <h3 className="font-display text-lg font-semibold">Ціна</h3>
          <PriceRangeSlider
            min={min}
            max={max}
            value={[filter.minPrice, filter.maxPrice]}
            onChange={([minPrice, maxPrice]) => update({ minPrice, maxPrice })}
          />
        </section>
      )}

      <section className="space-y-2">
        <h3 className="font-display text-lg font-semibold">Знижка</h3>
        <div className="flex flex-wrap gap-2">
          {[undefined, ...DISCOUNTS].map((d) => (
            <button
              key={d ?? "any"}
              type="button"
              onClick={() => update({ minDiscount: d })}
              aria-pressed={filter.minDiscount === d}
              className={cn(
                "rounded-full border min-h-9 px-3.5 text-[15px]",
                filter.minDiscount === d
                  ? "border-accent bg-accent text-on-accent"
                  : "border-line text-ink hover:border-accent",
              )}
            >
              {d ? `від ${d}%` : "Будь-яка"}
            </button>
          ))}
        </div>
      </section>

      <label className="flex items-center gap-2 text-base">
        <input
          type="checkbox"
          checked={Boolean(filter.endingSoon)}
          onChange={(e) => update({ endingSoon: e.target.checked || undefined })}
          className="h-4 w-4 accent-accent"
        />
        Акція скоро закінчується
      </label>

      {facets && facets.brands.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-display text-lg font-semibold">Бренд</h3>
          <BrandFilter
            brands={facets.brands}
            selected={filter.brands ?? []}
            onChange={(brands) => update({ brands })}
          />
        </section>
      )}

      {isActive && (
        <button
          type="button"
          onClick={reset}
          className="min-h-11 w-full rounded-full border border-muted hover:border-accent"
        >
          Скинути фільтри
        </button>
      )}
    </div>
  );
}
