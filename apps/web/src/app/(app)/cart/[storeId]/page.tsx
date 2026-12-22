"use client";

import { useParams } from "next/navigation";
import { useCart } from "@/features/cart/useCart";
import { useCartPrices } from "@/features/cart/useCartPrices";
import { CartLineRow } from "@/features/cart/components/CartLineRow";

export default function StoreReceiptPage() {
  const params = useParams<{ storeId: string }>();
  const {
    items,
    isLoading: isCartLoading,
    error: cartError,
    updateQuantity,
    replaceProduct,
    removeItem,
  } = useCart();
  const {
    summaries,
    isLoading: isPricesLoading,
    error: pricesError,
  } = useCartPrices(items);

  const isLoading = isCartLoading || isPricesLoading;
  const error = cartError ?? pricesError;

  if (isLoading) {
    return <p className="p-6 text-sm text-gray-500">loading...</p>;
  }

  if (error) {
    return <p className="p-6 text-sm text-red-600">{error}</p>;
  }

  const summary = summaries.find((entry) => entry.storeId === params.storeId);

  if (!summary) {
    return (
      <p className="p-6 text-sm text-gray-500">
        This receipt is empty or the store was not found.
      </p>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-lg font-semibold">{summary.storeName}</h1>
        <p className="text-sm text-gray-500">
          {summary.matchedItemCount} with {summary.totalItemCount} items in the
          store
        </p>
      </div>

      <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
        {summary.lines.map((line) => (
          <CartLineRow
            key={line.cartItemId}
            line={line}
            onChangeQuantity={updateQuantity}
            onReplace={replaceProduct}
            onRemove={removeItem}
          />
        ))}
      </ul>

      <div className="flex justify-end text-base font-semibold">
        Total: {summary.totalPrice.toFixed(2)} грн
      </div>
    </div>
  );
}
