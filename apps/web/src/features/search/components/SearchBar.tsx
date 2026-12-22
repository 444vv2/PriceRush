"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
    <div className="relative w-full">
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() =>
          setTimeout(() => setIsFocused(false), BLUR_CLOSE_DELAY_MS)
        }
        placeholder="Швидкий пошук: молоко, яйця, олія, хліб..."
        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500"
      />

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
