import Image from "next/image";
import { cn } from "@/lib/cn";
import { getChainLogoUrl } from "../chains";

interface ChainLogoProps {
  chain: string;
  name: string;
  /** sm: a list row, lg: a filter, a heading or the price board. */
  size?: "sm" | "lg";
  className?: string;
}

/** Chain logo on a white plate. */
export function ChainLogo({ chain, name, size = "sm", className }: ChainLogoProps) {
  const logoUrl = getChainLogoUrl(chain);

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden bg-white text-sm font-medium text-board",
        className ?? (size === "lg" ? "h-11 w-26 rounded-lg p-1.5" : "h-8 w-16 rounded p-1"),
      )}
    >
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={name}
          width={160}
          height={64}
          className="h-full w-full min-h-0 object-contain"
        />
      ) : (
        name
      )}
    </span>
  );
}
