"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "@/components/layout/nav-icons";
import { useProductSearch } from "../useProductSearch";
import { SearchResultsDropdown } from "./SearchResultsDropdown";

const MIN_QUERY_LENGTH = 2;

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const { results, isLoading, hasFailed } = useProductSearch(query);
  const isDropdownOpen = isFocused && query.trim().length >= MIN_QUERY_LENGTH;

  const handleSelectProduct = (productId: string) => {
    setQuery("");
    setIsFocused(false);
    router.push(`/products/${productId}`);
  };

  return (
    <div
      className="relative min-w-0 flex-1"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
      }}
    >
      <label className="flex h-11 items-center gap-3 rounded-lg bg-panel px-4 focus-within:outline-2 focus-within:outline-ink">
        <SearchIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            // Picking a result closes the list, but the cursor stays in the field.
            setIsFocused(true);
          }}
          onFocus={() => setIsFocused(true)}
          aria-label="Пошук товару"
          placeholder="Пошук товару"
          className="min-w-0 flex-1 bg-transparent outline-none"
        />
      </label>

      {isDropdownOpen && (
        <SearchResultsDropdown
          results={results}
          isLoading={isLoading}
          hasFailed={hasFailed}
          onSelect={handleSelectProduct}
        />
      )}
    </div>
  );
}
