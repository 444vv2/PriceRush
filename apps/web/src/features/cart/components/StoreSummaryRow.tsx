import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import type { StoreCartSummary } from "../aggregate";

interface StoreSummaryRowProps {
  summary: StoreCartSummary;
  isSelected: boolean;
  onSelect: () => void;
}

export function StoreSummaryRow({ summary, isSelected, onSelect }: StoreSummaryRowProps) {
  return (
    <li className="border-t border-line first:border-t-0">
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={onSelect}
        className={cn(
          "flex w-full items-center gap-3.5 px-4 text-left",
          isSelected ? "bg-accent py-4 text-on-accent" : "min-h-14 py-2 hover:bg-line/40",
        )}
      >
        <ChainLogo
          chain={summary.storeChain}
          name={summary.storeName}
          className={isSelected ? "h-12 w-22" : "h-10 w-22"}
        />
        <span className={cn("flex-1", isSelected ? "font-medium" : "text-muted")}>
          {summary.matchedItemCount} з {summary.totalItemCount}
        </span>
        <span
          className={cn(
            "font-display leading-none",
            isSelected ? "text-[40px] font-bold" : "text-[26px] font-semibold",
          )}
        >
          {formatPrice(summary.totalPrice)}
        </span>
      </button>
    </li>
  );
}
