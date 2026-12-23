"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "@/components/layout/nav-icons";
import { useProductSearch } from "../useProductSearch";
import { SearchResultsDropdown } from "./SearchResultsDropdown";

const MIN_QUERY_LENGTH = 2;
const BLUR_CLOSE_DELAY_MS = 150;

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const { results, isLoading } = useProductSearch(query);
  const isDropdownOpen = isFocused && query.trim().length >= MIN_QUERY_LENGTH;

  const handleSelectProduct = (productId: string) => {
    setQuery("");
    setIsFocused(false);
    router.push(`/products/${productId}`);
  };

  return (
    <div className="relative min-w-0 flex-1">
      <label className="flex h-12 items-center gap-2.5 rounded-full bg-panel px-4 focus-within:outline-2 focus-within:outline-accent sm:px-[18px]">
        <SearchIcon aria-hidden="true" className="h-5 w-5 shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() =>
            setTimeout(() => setIsFocused(false), BLUR_CLOSE_DELAY_MS)
          }
          aria-label="Пошук товару"
          placeholder="Що шукаємо?"
          className="min-w-0 flex-1 bg-transparent text-[17px] outline-none"
        />
      </label>

      {isDropdownOpen && (
        <SearchResultsDropdown
          results={results}
          isLoading={isLoading}
          onSelect={handleSelectProduct}
        />
      )}
    </div>
  );
}
