import type { ProductWithLowestPrice } from "@/features/catalog/types";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { formatPrice } from "@/lib/format";
import { SEARCH_LIMIT } from "../api";
import { SEARCH_FAILED } from "../useProductSearch";

interface SearchResultsDropdownProps {
  results: ProductWithLowestPrice[];
  isLoading: boolean;
  hasFailed: boolean;
  onSelect: (productId: string) => void;
}

export function SearchResultsDropdown({
  results,
  isLoading,
  hasFailed,
  onSelect,
}: SearchResultsDropdownProps) {
  return (
    // On phones the list is wider than the field, which shares its row with the logo.
    // Without preventDefault, dragging the scrollbar takes focus from the field and closes the list.
    <div
      onMouseDown={(event) => event.preventDefault()}
      className="absolute right-0 z-20 mt-2 max-h-[70vh] w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-line bg-panel shadow-xl shadow-black/30 sm:w-full"
    >
      {isLoading && <p className="px-4 py-3 text-muted">Шукаємо…</p>}

      {!isLoading && results.length === 0 && (
        <p className="px-4 py-3 text-muted">{hasFailed ? SEARCH_FAILED : "Нічого не знайдено"}</p>
      )}

      {!isLoading &&
        results.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => onSelect(product.id)}
            className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-line/50"
          >
            <ProductPhoto imageUrl={product.imageUrl} size={44} />
            <span className="line-clamp-2 flex-1 leading-snug">{product.name}</span>
            {product.lowestPrice && (
              <span className="shrink-0 font-display text-xl font-semibold">
                {formatPrice(product.lowestPrice.price)}
              </span>
            )}
          </button>
        ))}

      {!isLoading && results.length === SEARCH_LIMIT && (
        <p className="px-4 py-3 text-muted">Показано перші {SEARCH_LIMIT}. Щоб знайти інше, уточніть запит.</p>
      )}
    </div>
  );
}
