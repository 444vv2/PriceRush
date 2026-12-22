import Image from "next/image";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

interface SearchResultsDropdownProps {
  results: ProductWithLowestPrice[];
  isLoading: boolean;
  onSelect: (productId: string) => void;
}

export function SearchResultsDropdown({
  results,
  isLoading,
  onSelect,
}: SearchResultsDropdownProps) {
  return (
    <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
      {isLoading && <p className="px-4 py-3 text-sm text-gray-500">Searching…</p>}

      {!isLoading && results.length === 0 && (
        <p className="px-4 py-3 text-sm text-gray-500">No results found.</p>
      )}

      {!isLoading &&
        results.map((product) => (
          <button
            key={product.id}
            type="button"
            onMouseDown={() => onSelect(product.id)}
            className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-gray-50"
          >
            <ProductThumbnail imageUrl={product.imageUrl} name={product.name} />

            <span className="flex-1 truncate">{product.name}</span>

            {product.lowestPrice && (
              <span className="shrink-0 text-gray-500">
                from {product.lowestPrice.price} грн
              </span>
            )}
          </button>
        ))}
    </div>
  );
}

interface ProductThumbnailProps {
  imageUrl: string | null;
  name: string;
}

function ProductThumbnail({ imageUrl, name }: ProductThumbnailProps) {
  if (!imageUrl) {
    return <div className="h-8 w-8 shrink-0 rounded-md bg-gray-100" />;
  }

  return (
    <Image
      src={imageUrl}
      alt={name}
      width={32}
      height={32}
      className="h-8 w-8 shrink-0 rounded-md object-cover"
    />
  );
}
