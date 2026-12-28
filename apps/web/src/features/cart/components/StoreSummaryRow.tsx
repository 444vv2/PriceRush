import { ChainLogo } from "@/features/stores/components/ChainLogo";
import { cn } from "@/lib/cn";
import { formatPrice, plural } from "@/lib/format";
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
          "flex min-h-16 w-full items-center gap-4 px-4 text-left -outline-offset-2",
          isSelected ? "bg-accent text-on-accent" : "hover:bg-line/40",
        )}
      >
        <ChainLogo chain={summary.storeChain} name={summary.storeName} />
        <span className={cn("flex-1", !isSelected && "text-muted")}>
          {summary.matchedItemCount} з {summary.totalItemCount}
          {isSelected && ` ${plural(summary.totalItemCount, ["товару", "товарів", "товарів"])}`}
        </span>
        <span className="font-display text-3xl font-semibold">{formatPrice(summary.totalPrice)}</span>
      </button>
    </li>
  );
}
