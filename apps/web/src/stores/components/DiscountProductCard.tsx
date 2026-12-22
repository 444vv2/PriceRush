import Link from "next/link";
import type { Price } from "@/features/catalog/types";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";

interface DiscountProductCardProps {
  entry: Price;
}

export function DiscountProductCard({ entry }: DiscountProductCardProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition hover:border-green-500 hover:shadow-sm">
      <Link href={`/products/${entry.product.id}`} className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{entry.product.name}</p>
        {entry.product.brand && (
          <p className="text-xs text-gray-500">{entry.product.brand}</p>
        )}
      </Link>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-base font-semibold text-green-600">
            {entry.price} грн
          </p>
          {entry.oldPrice && (
            <p className="text-xs text-gray-400 line-through">
              {entry.oldPrice} грн
            </p>
          )}
          {entry.discountPercent && (
            <p className="text-xs font-medium text-red-500">
              -{entry.discountPercent}%
            </p>
          )}
        </div>

        <AddToCartButton productId={entry.product.id} />
      </div>
    </div>
  );
}
