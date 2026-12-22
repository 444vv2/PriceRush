import Image from "next/image";
import type { Product, Price } from "@/features/catalog/types";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { FavoriteButton } from "@/features/favorites/components/FavoriteButton";
import { calculateSavingsPercent } from "../format";

interface ProductHeroProps {
  product: Product;
  visiblePrices: Price[];
}

export function ProductHero({ product, visiblePrices }: ProductHeroProps) {
  const cheapest = visiblePrices[0] ?? null;
  const mostExpensive = visiblePrices[visiblePrices.length - 1] ?? null;

  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <ProductImage imageUrl={product.imageUrl} name={product.name} />

      <div className="flex flex-1 flex-col gap-3">
        {product.category && (
          <span className="text-xs uppercase tracking-wide text-gray-400">
            {product.category}
          </span>
        )}

        <div>
          <h1 className="text-xl font-semibold">{product.name}</h1>
          {product.brand && (
            <p className="text-sm text-gray-500">{product.brand}</p>
          )}
        </div>

        {cheapest && (
          <PriceBlock cheapest={cheapest} mostExpensive={mostExpensive} />
        )}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <AddToCartButton productId={product.id} />
          <FavoriteButton productId={product.id} />
          <PriceAlertButton />
        </div>
      </div>
    </div>
  );
}

interface ProductImageProps {
  imageUrl: string | null;
  name: string;
}

function ProductImage({ imageUrl, name }: ProductImageProps) {
  if (!imageUrl) {
    return <div className="h-40 w-40 shrink-0 rounded-lg bg-gray-100" />;
  }

  return (
    <Image
      src={imageUrl}
      alt={name}
      width={160}
      height={160}
      className="h-40 w-40 shrink-0 rounded-lg border border-gray-100 object-contain p-2"
    />
  );
}

interface PriceBlockProps {
  cheapest: Price;
  mostExpensive: Price | null;
}

function PriceBlock({ cheapest, mostExpensive }: PriceBlockProps) {
  const savingsPercent =
    mostExpensive && mostExpensive.id !== cheapest.id
      ? calculateSavingsPercent(
          Number(cheapest.price),
          Number(mostExpensive.price),
        )
      : 0;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-semibold text-green-600">
          {cheapest.price} ₴
        </span>
        {cheapest.oldPrice && (
          <span className="text-base text-gray-400 line-through">
            {cheapest.oldPrice} ₴
          </span>
        )}
      </div>

      {savingsPercent > 0 && (
        <p className="text-sm text-gray-500">
          The cheapest price in{" "}
          <span className="font-medium text-gray-700">
            {cheapest.store.name}
          </span>
          {" · "}
          {savingsPercent}% savings
        </p>
      )}
    </div>
  );
}

function PriceAlertButton() {
  return (
    <button
      type="button"
      disabled
      title="This feature is not yet implemented"
      className="cursor-not-allowed rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-300"
    >
      Price Alert
    </button>
  );
}
