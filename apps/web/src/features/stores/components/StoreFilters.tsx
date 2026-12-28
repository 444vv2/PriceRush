"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { StoreDiscountSort, StoreDiscountsFilter, StoreFacets } from "../api";
import { PriceRangeSlider } from "./PriceRangeSlider";
import { BrandFilter } from "./BrandFilter";
import { CategoryFilter } from "./CategoryFilter";
import { FilterCheckbox } from "./FilterCheckbox";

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

/** How many side-panel filters are set, for the mobile "Фільтри" button. */
export function countSideFilters(filter: StoreDiscountsFilter): number {
  return (
    (filter.minPrice != null || filter.maxPrice != null ? 1 : 0) +
    (filter.minDiscount ? 1 : 0) +
    (filter.endingSoon ? 1 : 0) +
    (filter.brands?.length ?? 0) +
    (filter.types?.length ?? 0)
  );
}

/** Search and sort above the list. */
export function StoreToolbar({
  filter,
  update,
  chainName,
  onOpenFilters,
}: FiltersProps & { chainName?: string; onOpenFilters: () => void }) {
  const sideCount = countSideFilters(filter);
  const [search, setSearch] = useState(filter.search ?? "");
  // Follow the URL when it changes from outside (reset, back button), but not
  // when it catches up with this field: more may have been typed by then.
  const [urlSearch, setUrlSearch] = useState(filter.search ?? "");
  const [sentSearch, setSentSearch] = useState(urlSearch);
  if ((filter.search ?? "") !== urlSearch) {
    const next = filter.search ?? "";
    setUrlSearch(next);
    if (next !== sentSearch) {
      setSentSearch(next);
      setSearch(next);
    }
  }

  // Query the API once typing pauses, not on every key.
  useEffect(() => {
    const next = search.trim();
    if (next === (filter.search ?? "")) return;
    const timer = setTimeout(() => {
      setSentSearch(next);
      update({ search: next });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search, filter.search, update]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Пошук серед акцій мережі"
        placeholder={chainName ? `Пошук у ${chainName}` : "Пошук"}
        className="min-h-11 flex-1 rounded-lg bg-panel px-4 focus:outline-2 focus:outline-ink"
      />
      <div className="flex gap-2">
        <select
          value={filter.sort ?? "DISCOUNT"}
          onChange={(e) => update({ sort: e.target.value as StoreDiscountSort })}
          aria-label="Сортування"
          className="min-h-11 flex-1 rounded-lg border border-bar bg-board px-4 hover:border-muted focus:outline-2 focus:outline-ink sm:flex-none"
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
          className="min-h-11 rounded-lg border border-bar px-4 hover:border-muted lg:hidden"
        >
          Фільтри{sideCount > 0 && ` (${sideCount})`}
        </button>
      </div>
    </div>
  );
}

/** Category, price, discount, ending soon and brand filters in the side column. */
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
    <div className="space-y-8">
      {facets && facets.types.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-display text-xl font-semibold">Категорія</h3>
          <CategoryFilter
            types={facets.types}
            selected={filter.types ?? []}
            onChange={(types) => update({ types })}
          />
        </section>
      )}

      {facets && max > min && (
        <section className="space-y-2">
          <h3 className="font-display text-xl font-semibold">Ціна, грн</h3>
          <PriceRangeSlider
            min={min}
            max={max}
            value={[filter.minPrice, filter.maxPrice]}
            onChange={([minPrice, maxPrice]) => update({ minPrice, maxPrice })}
          />
        </section>
      )}

      <section className="space-y-2">
        <h3 className="font-display text-xl font-semibold">Знижка від</h3>
        <div className="flex overflow-hidden rounded-lg border border-bar">
          {[undefined, ...DISCOUNTS].map((d) => (
            <button
              key={d ?? "any"}
              type="button"
              onClick={() => update({ minDiscount: d })}
              aria-pressed={filter.minDiscount === d}
              className={cn(
                "min-h-10 px-3 whitespace-nowrap text-muted -outline-offset-2 hover:text-ink aria-pressed:bg-line aria-pressed:text-ink",
                d && "flex-1",
              )}
            >
              {d ? `${d}%` : "Будь-яка"}
            </button>
          ))}
        </div>
      </section>

      <FilterCheckbox
        label="Акція скоро закінчується"
        checked={Boolean(filter.endingSoon)}
        onChange={(checked) => update({ endingSoon: checked || undefined })}
      />

      {facets && facets.brands.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-display text-xl font-semibold">Бренд</h3>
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
          className="min-h-11 w-full rounded-lg border border-bar hover:border-muted"
        >
          Скинути фільтри
        </button>
      )}
    </div>
  );
}
