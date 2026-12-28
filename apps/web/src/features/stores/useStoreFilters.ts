"use client";

import { useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import type { StoreDiscountSort, StoreDiscountsFilter } from "./api";

const SORTS: StoreDiscountSort[] = ["DISCOUNT", "PRICE_ASC", "PRICE_DESC", "NAME"];

const list = (value: string | null) =>
  value ? value.split(",").filter(Boolean) : undefined;

const num = (value: string | null) => {
  const n = value === null ? NaN : Number(value);
  return Number.isFinite(n) ? n : undefined;
};

function readFilter(params: URLSearchParams): StoreDiscountsFilter {
  const sort = params.get("sort") as StoreDiscountSort | null;
  return {
    search: params.get("q") ?? undefined,
    types: list(params.get("types")),
    brands: list(params.get("brands")),
    minPrice: num(params.get("min")),
    maxPrice: num(params.get("max")),
    minDiscount: num(params.get("discount")),
    endingSoon: params.get("soon") === "1" || undefined,
    sort: sort && SORTS.includes(sort) ? sort : undefined,
  };
}

// Changes window.location at once, so the next click builds on this one.
// The page has no server part, so there is nothing to ask the server for.
const replaceQuery = (query: string) =>
  window.history.replaceState(null, "", window.location.pathname + (query && `?${query}`));

/**
 * Store page filters kept in the URL (?q=&types=&brands=&min=&max=&discount=&soon=1&sort=),
 * so a filtered list can be shared and the back button restores it.
 */
export function useStoreFilters() {
  const params = useSearchParams();
  const filter = useMemo(() => readFilter(params), [params]);

  const update = useCallback((changes: Partial<StoreDiscountsFilter>) => {
    const next = { ...readFilter(new URLSearchParams(window.location.search)), ...changes };
    const query = new URLSearchParams();
    if (next.search?.trim()) query.set("q", next.search.trim());
    if (next.types?.length) query.set("types", next.types.join(","));
    if (next.brands?.length) query.set("brands", next.brands.join(","));
    if (next.minPrice != null) query.set("min", String(next.minPrice));
    if (next.maxPrice != null) query.set("max", String(next.maxPrice));
    if (next.minDiscount) query.set("discount", String(next.minDiscount));
    if (next.endingSoon) query.set("soon", "1");
    if (next.sort && next.sort !== "DISCOUNT") query.set("sort", next.sort);
    replaceQuery(query.toString());
  }, []);

  const reset = useCallback(() => replaceQuery(""), []);

  const isActive = params.toString().length > 0;

  return { filter, update, reset, isActive };
}
