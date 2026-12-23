import Image from "next/image";
import { getChainLogoUrl } from "@/features/stores/chains";
import { formatUpdatedAt } from "../format";
import type { Price } from "@/features/catalog/types";

interface PriceComparisonGridProps {
  prices: Price[];
  lastUpdatedStoreId?: string | null;
}

export function PriceComparisonGrid({
  prices,
  lastUpdatedStoreId,
}: PriceComparisonGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {prices.map((entry, index) => (
        <StorePriceCard
          key={entry.id}
          entry={entry}
          isCheapest={index === 0}
          isJustUpdated={entry.store.id === lastUpdatedStoreId}
        />
      ))}
    </div>
  );
}

interface StorePriceCardProps {
  entry: Price;
  isCheapest: boolean;
  isJustUpdated?: boolean;
}

function StorePriceCard({
  entry,
  isCheapest,
  isJustUpdated,
}: StorePriceCardProps) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-lg border p-4 transition-all duration-300 ${
        isJustUpdated
          ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-400"
          : isCheapest
            ? "border-green-500"
            : "border-gray-200"
      }`}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <span className="text-sm font-medium">{entry.store.name}</span>

        <div>
          <span
            className={`text-xl font-semibold ${isCheapest ? "text-green-600" : "text-gray-900"}`}
          >
            {entry.price} ₴
          </span>
          {entry.oldPrice && (
            <span className="ml-2 text-sm text-gray-400 line-through">
              {entry.oldPrice} ₴
            </span>
          )}
        </div>

        {entry.store.address && (
          <p className="truncate text-xs text-gray-500">
            {entry.store.address}
          </p>
        )}

        <p className="text-xs text-gray-400">
          Updated at {formatUpdatedAt(entry.collectedAt)}
        </p>
      </div>

      <StoreLogo chain={entry.store.chain} name={entry.store.name} />
    </div>
  );
}

interface StoreLogoProps {
  chain: string;
  name: string;
}

function StoreLogo({ chain, name }: StoreLogoProps) {
  const logoUrl = getChainLogoUrl(chain);

  if (!logoUrl) {
    return (
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-gray-100 text-lg font-medium text-gray-500">
        {chain.charAt(0)}
      </span>
    );
  }

  return (
    <Image
      src={logoUrl}
      alt={name}
      width={64}
      height={64}
      className="h-16 w-16 shrink-0 object-contain"
    />
  );
}
