"use client";

import { useMemo, useState } from "react";
import type { FacetCount } from "../api";
import { FilterCheckbox } from "./FilterCheckbox";

interface BrandFilterProps {
  brands: FacetCount[];
  selected: string[];
  onChange: (brands: string[]) => void;
}

const VISIBLE = 30;

export function BrandFilter({ brands, selected, onChange }: BrandFilterProps) {
  const [query, setQuery] = useState("");
  const chosen = useMemo(() => new Set(selected.map((b) => b.toLowerCase())), [selected]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matching = q ? brands.filter((b) => b.value.toLowerCase().includes(q)) : brands;
    // Selected brands stay on top so they can be unticked after a search.
    return [
      ...matching.filter((b) => chosen.has(b.value.toLowerCase())),
      ...matching.filter((b) => !chosen.has(b.value.toLowerCase())).slice(0, VISIBLE),
    ];
  }, [brands, query, chosen]);

  const toggle = (brand: string) =>
    onChange(
      chosen.has(brand.toLowerCase())
        ? selected.filter((b) => b.toLowerCase() !== brand.toLowerCase())
        : [...selected, brand],
    );

  return (
    <div className="space-y-2">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Пошук бренду"
        placeholder="Пошук бренду"
        className="min-h-11 w-full rounded-lg bg-panel px-4 focus:outline-2 focus:outline-ink"
      />
      <ul className="max-h-64 overflow-y-auto pr-2">
        {shown.map((b) => (
          <li key={b.value}>
            <FilterCheckbox
              label={b.value}
              count={b.count}
              checked={chosen.has(b.value.toLowerCase())}
              onChange={() => toggle(b.value)}
            />
          </li>
        ))}
        {shown.length === 0 && <li className="text-muted">Нічого не знайдено</li>}
      </ul>
    </div>
  );
}
