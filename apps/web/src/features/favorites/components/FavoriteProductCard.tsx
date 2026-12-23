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
    <li className="flex items-center gap-3 border-t border-line px-4 py-3 first:border-t-0 sm:gap-4 sm:px-5">
      <ProductPhoto imageUrl={product.imageUrl} size={56} className="self-start" />

      <div className="min-w-0 flex-1">
        <Link href={`/products/${product.id}`} className="leading-snug hover:text-accent sm:text-lg">
          {product.name}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-4">
          {lowestPrice && (
            <ChainLogo
              chain={lowestPrice.store.chain}
              name={lowestPrice.store.name}
              className="h-8 w-19"
            />
          )}
          <button
            type="button"
            onClick={() => onRemove(product.id)}
            aria-label={`Прибрати з улюблених: ${product.name}`}
            className="min-h-10 text-[15px] text-muted underline underline-offset-4 hover:text-accent"
          >
            Прибрати
          </button>
        </div>
      </div>

      {lowestPrice ? (
        <div className="text-right">
          <p className="font-display text-[28px] leading-none font-bold text-accent sm:text-[34px]">
            {formatPrice(lowestPrice.price)}
          </p>
          {lowestPrice.oldPrice && (
            <s className="text-[15px] text-muted">{formatPrice(lowestPrice.oldPrice)}</s>
          )}
        </div>
      ) : (
        <span className="text-right text-muted">Зараз немає ціни</span>
      )}
    </li>
  );
}
