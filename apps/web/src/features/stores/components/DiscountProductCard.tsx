import Link from "next/link";
import type { Price } from "@/features/catalog/types";

interface DiscountProductCardProps {
  entry: Price;
}

export function DiscountProductCard({ entry }: DiscountProductCardProps) {
  return (
    <Link
      href={`/products/${entry.product.id}`}
      className="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition hover:border-green-500 hover:shadow-sm"
    >
      <div>
        <p className="text-sm font-medium">{entry.product.name}</p>
        {entry.product.brand && (
          <p className="text-xs text-gray-500">{entry.product.brand}</p>
        )}
      </div>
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
    </Link>
  );
}
