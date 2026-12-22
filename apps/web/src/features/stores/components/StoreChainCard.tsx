import Image from "next/image";
import Link from "next/link";
import type { ChainSummary } from "../types";

interface StoreChainCardProps {
  chainSummary: ChainSummary;
}

export function StoreChainCard({ chainSummary }: StoreChainCardProps) {
  return (
    <Link
      href={`/stores/${chainSummary.representativeStoreId}`}
      className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-5 transition hover:border-green-500 hover:shadow-sm"
    >
      <div className="flex flex-col gap-1">
        <span className="text-base font-semibold">{chainSummary.chain}</span>
        <span className="text-xs text-gray-500">
          {chainSummary.storeCount} {storeCountLabel(chainSummary.storeCount)}
        </span>
      </div>

      <ChainLogo chainSummary={chainSummary} />
    </Link>
  );
}

function ChainLogo({ chainSummary }: StoreChainCardProps) {
  if (chainSummary.logoUrl) {
    return (
      <Image
        src={chainSummary.logoUrl}
        alt={chainSummary.chain}
        width={64}
        height={64}
        className="h-16 w-16 shrink-0 object-contain"
      />
    );
  }

  return (
    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-gray-100 text-lg font-medium text-gray-500">
      {chainSummary.chain.charAt(0)}
    </span>
  );
}

function storeCountLabel(count: number): string {
  return count === 1 ? "store" : "stores";
}
