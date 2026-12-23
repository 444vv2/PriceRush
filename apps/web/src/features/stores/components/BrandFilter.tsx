"use client";

import { useMemo, useState } from "react";
import type { FacetCount } from "../api";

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
        placeholder={`Пошук серед ${brands.length} брендів`}
        className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-sm focus:border-green-500 focus:outline-none"
      />
      <ul className="max-h-56 space-y-0.5 overflow-y-auto">
        {shown.map((b) => (
          <li key={b.value}>
            <label className="flex items-center gap-2 rounded px-1 py-0.5 text-sm text-gray-700 hover:bg-gray-50">
              <input
                type="checkbox"
                checked={chosen.has(b.value.toLowerCase())}
                onChange={() => toggle(b.value)}
                className="h-4 w-4 accent-green-600"
              />
              <span className="flex-1 truncate">{b.value}</span>
              <span className="text-xs text-gray-400">{b.count}</span>
            </label>
          </li>
        ))}
        {shown.length === 0 && <li className="px-1 text-sm text-gray-400">Нічого не знайдено</li>}
      </ul>
    </div>
  );
}
