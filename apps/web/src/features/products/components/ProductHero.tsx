import type { Product } from "@/features/catalog/types";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { FavoriteButton } from "@/features/favorites/components/FavoriteButton";

export function ProductHero({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
      <ProductPhoto imageUrl={product.imageUrl} size={220} className="rounded-2xl" />
      <div className="min-w-0 flex-1">
        {product.brand && <p className="text-[17px] text-muted">{product.brand}</p>}
        <h1 className="mt-1 mb-5 font-display text-[32px] leading-[1.08] font-bold text-balance sm:text-[44px]">
          {product.name}
        </h1>
        <div className="flex flex-wrap gap-2.5">
          <AddToCartButton productId={product.id} />
          <FavoriteButton productId={product.id} />
        </div>
      </div>
    </div>
  );
}
