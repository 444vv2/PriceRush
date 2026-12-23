"use client";

import { useState } from "react";
import { Notice } from "@/components/ui/Notice";
import { CartLineRow } from "@/features/cart/components/CartLineRow";
import { StoreSummaryRow } from "@/features/cart/components/StoreSummaryRow";
import { useCart } from "@/features/cart/useCart";
import { useCartPrices } from "@/features/cart/useCartPrices";
import { useChainFilterStore } from "@/stores/chain-filter-store";
import { plural } from "@/lib/format";

export default function CartPage() {
  const {
    items,
    isLoading: isCartLoading,
    error: cartError,
    updateQuantity,
    replaceProduct,
    removeItem,
  } = useCart();
  const { summaries, isLoading: isPricesLoading, error: pricesError } = useCartPrices(items);
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

  const error = cartError ?? pricesError;
  if (error) return <Notice isError>{error}</Notice>;
  if (isCartLoading || isPricesLoading) return <Notice>Завантаження…</Notice>;
  if (items.length === 0) {
    return <Notice>Кошик порожній. Відкрийте товар і натисніть «Додати в кошик».</Notice>;
  }

  const visible = summaries.filter((summary) => !hiddenChains.includes(summary.storeChain));
  const selected = visible.find((summary) => summary.storeId === selectedStoreId) ?? visible[0];
  // Without a chain to show, the products still can be replaced or removed.
  const lines =
    selected?.lines ??
    items.map((item) => ({
      cartItemId: item.id,
      quantity: item.quantity,
      product: item.product,
      price: null,
    }));

  return (
    <div className="space-y-5">
      <h1 className="font-display text-[38px] leading-none font-bold sm:text-5xl">
        Кошик, {items.length} {plural(items.length, ["товар", "товари", "товарів"])}
      </h1>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
        {visible.length > 0 ? (
          <section>
            <h2 className="mb-2 text-muted">Скільки коштує в кожній мережі, грн</h2>
            <ul className="overflow-hidden rounded-[14px] bg-panel">
              {visible.map((summary) => (
                <StoreSummaryRow
                  key={summary.storeId}
                  summary={summary}
                  isSelected={summary === selected}
                  onSelect={() => setSelectedStoreId(summary.storeId)}
                />
              ))}
            </ul>
          </section>
        ) : (
          <Notice>
            {summaries.length > 0
              ? "Усі мережі з вашими товарами сховано. Повернути їх можна логотипами на головній."
              : "Зараз жодна мережа не має цін на ці товари."}
          </Notice>
        )}

        <section className="-mx-4 overflow-hidden bg-panel sm:mx-0 sm:rounded-[14px]">
          <h2 className="px-4 py-3 font-display text-2xl font-semibold sm:px-5">
            {selected ? `Список для мережі ${selected.storeName}` : "Ваші товари"}
          </h2>
          <ul>
            {lines.map((line) => (
              <CartLineRow
                key={line.cartItemId}
                line={line}
                storeName={selected?.storeName ?? null}
                onChangeQuantity={updateQuantity}
                onReplace={replaceProduct}
                onRemove={removeItem}
              />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
