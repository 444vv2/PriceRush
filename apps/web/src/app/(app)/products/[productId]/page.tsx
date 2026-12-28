"use client";

import { useParams } from "next/navigation";
import { Notice } from "@/components/ui/Notice";
import { PriceAlertPanel } from "@/features/alerts/components/PriceAlertPanel";
import { PriceBoard } from "@/features/products/components/PriceBoard";
import { PriceHistoryChart } from "@/features/products/components/PriceHistoryChart";
import { ProductHero } from "@/features/products/components/ProductHero";
import { usePriceComparison } from "@/features/products/usePriceComparison";
import { useStoreChains } from "@/features/stores/useStoreChains";
import { useChainFilterStore } from "@/stores/chain-filter-store";

export default function ProductPage() {
  const { productId } = useParams<{ productId: string }>();
  const { product, prices, isLoading, error, lastUpdatedStoreId } =
    usePriceComparison(productId);
  const { chains } = useStoreChains();
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);

  if (isLoading) return <Notice>Завантаження…</Notice>;
  if (error) return <Notice isError>{error}</Notice>;
  if (!product) return <Notice>Такого товару немає.</Notice>;

  const visiblePrices = prices
    .filter((entry) => !hiddenChains.includes(entry.store.chain))
    .sort((a, b) => Number(a.price) - Number(b.price));
  const missingChains = chains
    .filter(({ chain }) => !hiddenChains.includes(chain))
    .filter(({ chain }) => !prices.some((entry) => entry.store.chain === chain))
    .map(({ name }) => name);

  return (
    <div className="space-y-8">
      <ProductHero product={product} />

      {prices.length === 0 ? (
        <Notice>Актуальних цін на цей товар зараз немає.</Notice>
      ) : visiblePrices.length === 0 ? (
        <Notice>
          Усі мережі, де є цей товар, сховано. Повернути їх можна логотипами на головній.
        </Notice>
      ) : (
        <PriceBoard
          prices={visiblePrices}
          missingChains={missingChains}
          lastUpdatedStoreId={lastUpdatedStoreId}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <PriceHistoryChart productId={productId} />
        <PriceAlertPanel productId={productId} currentPrice={visiblePrices[0]?.price} />
      </div>
    </div>
  );
}
