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
  const { prices, isLoading, error, lastUpdatedStoreId } = usePriceComparison(productId);
  const { chains } = useStoreChains();
  const hiddenChains = useChainFilterStore((state) => state.hiddenChains);

  if (isLoading) return <Notice>Завантаження…</Notice>;
  if (error) return <Notice isError>{error}</Notice>;
  if (prices.length === 0) return <Notice>Актуальних цін на цей товар зараз немає.</Notice>;

  const visiblePrices = prices
    .filter((entry) => !hiddenChains.includes(entry.store.chain))
    .sort((a, b) => Number(a.price) - Number(b.price));
  const missingChains = chains
    .filter(({ chain }) => !hiddenChains.includes(chain))
    .filter(({ chain }) => !prices.some((entry) => entry.store.chain === chain))
    .map(({ name }) => name);

  return (
    <div className="space-y-7">
      <ProductHero product={prices[0].product} />

      {visiblePrices.length === 0 ? (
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

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start">
        <PriceHistoryChart productId={productId} />
        <PriceAlertPanel productId={productId} currentPrice={visiblePrices[0]?.price} />
      </div>
    </div>
  );
}
