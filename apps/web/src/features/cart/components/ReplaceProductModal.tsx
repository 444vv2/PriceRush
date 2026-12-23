"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { SEARCH_LIMIT } from "@/features/search/api";
import { useProductSearch } from "@/features/search/useProductSearch";
import { formatPrice } from "@/lib/format";

interface ReplaceProductModalProps {
  onSelect: (productId: string) => void;
  onClose: () => void;
}

const MIN_QUERY_LENGTH = 2;

export function ReplaceProductModal({ onSelect, onClose }: ReplaceProductModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const { results, isLoading } = useProductSearch(query);
  const isTooShort = query.trim().length < MIN_QUERY_LENGTH;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Заміна товару"
      onCancel={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-lg rounded-[14px] bg-panel p-0 text-ink backdrop:bg-black/60"
    >
      <div className="space-y-3 p-4 sm:p-5">
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="На що замінити"
          placeholder="На що замінити?"
          className="h-12 w-full rounded-full border border-muted bg-transparent px-[18px] text-[17px] outline-none focus:border-accent"
        />

        <div className="-mx-4 max-h-80 overflow-y-auto sm:-mx-5">
          {isTooShort && <p className="px-5 py-2 text-muted">Введіть щонайменше {MIN_QUERY_LENGTH} літери.</p>}
          {isLoading && <p className="px-5 py-2 text-muted">Шукаємо…</p>}
          {!isLoading && !isTooShort && results.length === 0 && (
            <p className="px-5 py-2 text-muted">За запитом «{query}» нічого не знайдено.</p>
          )}
          {!isLoading &&
            results.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelect(product.id)}
                className="flex w-full items-center gap-3 px-5 py-2 text-left hover:bg-line/50"
              >
                <ProductPhoto imageUrl={product.imageUrl} size={44} />
                <span className="flex-1 leading-snug">{product.name}</span>
                {product.lowestPrice && (
                  <span className="font-display text-lg font-semibold text-accent">
                    {formatPrice(product.lowestPrice.price)}
                  </span>
                )}
              </button>
            ))}
          {!isLoading && results.length === SEARCH_LIMIT && (
            <p className="px-5 py-3 text-muted">Показано перші {SEARCH_LIMIT}. Щоб знайти інше, уточніть запит.</p>
          )}
        </div>

        <Button variant="outline" onClick={onClose}>
          Скасувати
        </Button>
      </div>
    </dialog>
  );
}
