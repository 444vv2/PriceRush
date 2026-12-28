import Link from "next/link";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import type { ProductWithLowestPrice } from "@/features/catalog/types";
import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { formatPrice } from "@/lib/format";

interface FavoriteProductCardProps {
  product: ProductWithLowestPrice;
  onRemove: (productId: string) => void;
}

export function FavoriteProductCard({ product, onRemove }: FavoriteProductCardProps) {
  const { lowestPrice } = product;

  return (
    <li className="flex min-h-16 items-center gap-4 border-t border-line py-2">
      <ProductPhoto imageUrl={product.imageUrl} size={48} className="self-start sm:self-center" />

      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
        <Link
          href={`/products/${product.id}`}
          className="underline-offset-4 hover:underline sm:flex-1"
        >
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-4 sm:mt-0 sm:flex-row-reverse">
          {lowestPrice && (
            <ChainLogo chain={lowestPrice.store.chain} name={lowestPrice.store.name} />
          )}
          <button
            type="button"
            onClick={() => onRemove(product.id)}
            aria-label={`Прибрати з улюблених: ${product.name}`}
            className="min-h-10 text-sm text-muted underline-offset-4 hover:underline"
          >
            Прибрати
          </button>
        </div>
      </div>

      {lowestPrice ? (
        <div className="text-right sm:flex sm:flex-row-reverse sm:items-center">
          <p className="font-display text-3xl font-semibold sm:w-28">
            {formatPrice(lowestPrice.price)}
          </p>
          <s className="text-muted sm:w-24">{lowestPrice.oldPrice && formatPrice(lowestPrice.oldPrice)}</s>
        </div>
      ) : (
        <span className="text-right text-muted">Зараз немає ціни</span>
      )}
    </li>
  );
}
