import Link from "next/link";
import Image from "next/image";
import type { ProductWithLowestPrice } from "@/features/catalog/types";

interface FavoriteProductCardProps {
  product: ProductWithLowestPrice;
  onRemove: (productId: string) => void;
}

export function FavoriteProductCard({
  product,
  onRemove,
}: FavoriteProductCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-4">
      <ProductThumbnail imageUrl={product.imageUrl} name={product.name} />

      <Link href={`/products/${product.id}`} className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{product.name}</p>
        {product.brand && (
          <p className="text-xs text-gray-500">{product.brand}</p>
        )}
      </Link>

      <PriceBlock product={product} />

      <button
        type="button"
        onClick={() => onRemove(product.id)}
        className="text-sm text-red-500 hover:text-red-700"
      >
        Remove
      </button>
    </div>
  );
}

interface ProductThumbnailProps {
  imageUrl: string | null;
  name: string;
}

function ProductThumbnail({ imageUrl, name }: ProductThumbnailProps) {
  if (!imageUrl) {
    return <div className="h-14 w-14 shrink-0 rounded-md bg-gray-100" />;
  }

  return (
    <Image
      src={imageUrl}
      alt={name}
      width={56}
      height={56}
      className="h-14 w-14 shrink-0 rounded-md object-cover"
    />
  );
}

function PriceBlock({ product }: { product: ProductWithLowestPrice }) {
  if (!product.lowestPrice) {
    return (
      <span className="w-28 text-right text-sm text-gray-300">
        No prices available
      </span>
    );
  }

  return (
    <div className="w-28 text-right">
      <p className="text-sm font-semibold text-green-600">
        {product.lowestPrice.price} грн
      </p>
      {product.lowestPrice.oldPrice && (
        <p className="text-xs text-gray-400 line-through">
          {product.lowestPrice.oldPrice} грн
        </p>
      )}
      <p className="text-xs text-gray-400">{product.lowestPrice.store.name}</p>
    </div>
  );
}
