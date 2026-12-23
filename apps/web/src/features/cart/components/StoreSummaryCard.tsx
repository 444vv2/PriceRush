import Image from "next/image";
import Link from "next/link";
import { getChainLogoUrl } from "@/features/stores/chains";
import type { StoreCartSummary } from "../aggregate";

interface StoreSummaryCardProps {
  summary: StoreCartSummary;
  isCheapest: boolean;
}

export function StoreSummaryCard({
  summary,
  isCheapest,
}: StoreSummaryCardProps) {
  return (
    <Link
      href={`/cart/${summary.storeId}`}
      className={`flex flex-col gap-2 rounded-lg border p-5 transition hover:shadow-sm ${
        isCheapest
          ? "border-green-500"
          : "border-gray-200 hover:border-green-500"
      }`}
    >
      <div className="flex items-center gap-2">
        <StoreLogo chain={summary.storeChain} name={summary.storeName} />
        <span className="text-sm font-medium text-gray-500">
          {summary.storeName}
        </span>
      </div>
      <span
        className={`text-2xl font-semibold ${isCheapest ? "text-green-600" : "text-gray-900"}`}
      >
        {summary.totalPrice.toFixed(2)} грн
      </span>
      <span className="text-xs text-gray-400">
        {summary.matchedItemCount} with {summary.totalItemCount} items matched
      </span>
    </Link>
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
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-500">
        {chain.charAt(0)}
      </span>
    );
  }

  return (
    <Image
      src={logoUrl}
      alt={name}
      width={24}
      height={24}
      className="h-6 w-6 object-contain"
    />
  );
}
