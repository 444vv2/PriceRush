import type { Product } from "@/features/catalog/types";
import { PageTitle } from "@/components/ui/PageTitle";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { FavoriteButton } from "@/features/favorites/components/FavoriteButton";

export function ProductHero({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
      <ProductPhoto imageUrl={product.imageUrl} size={220} className="rounded-xl" />
      <div className="min-w-0 flex-1">
        {product.brand && <p className="mb-1 text-muted">{product.brand}</p>}
        <PageTitle>{product.name}</PageTitle>
        <div className="mt-5 flex flex-wrap gap-2">
          <AddToCartButton productId={product.id} />
          <FavoriteButton productId={product.id} />
        </div>
      </div>
    </div>
  );
}
