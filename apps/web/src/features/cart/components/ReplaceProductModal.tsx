"use client";

import { useState } from "react";
import { useProductSearch } from "@/features/search/useProductSearch";

interface ReplaceProductModalProps {
  onSelect: (productId: string) => void;
  onClose: () => void;
}

const MIN_QUERY_LENGTH = 2;

export function ReplaceProductModal({
  onSelect,
  onClose,
}: ReplaceProductModalProps) {
  const [query, setQuery] = useState("");
  const { results, isLoading } = useProductSearch(query);

  return (
    <div
      className="fixed inset-0 z-20 flex items-start justify-center bg-black/30 pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg bg-white p-4 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a product to replace..."
          className="w-full rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-green-500"
        />

        <div className="mt-3 max-h-72 overflow-y-auto">
          {query.trim().length < MIN_QUERY_LENGTH && (
            <p className="px-1 py-2 text-sm text-gray-400">
              Enter at least {MIN_QUERY_LENGTH} characters to search
            </p>
          )}

          {isLoading && (
            <p className="px-1 py-2 text-sm text-gray-500">Searching…</p>
          )}

          {!isLoading &&
            query.trim().length >= MIN_QUERY_LENGTH &&
            results.length === 0 && (
              <p className="px-1 py-2 text-sm text-gray-500">
                No products found for "{query}"
              </p>
            )}

          {!isLoading &&
            results.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelect(product.id)}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                <span>{product.name}</span>
                {product.lowestPrice && (
                  <span className="text-gray-500">
                    from {product.lowestPrice.price} грн
                  </span>
                )}
              </button>
            ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 text-sm text-gray-500 hover:text-gray-800"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
