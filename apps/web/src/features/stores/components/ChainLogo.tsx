import Image from "next/image";
import { cn } from "@/lib/cn";
import { getChainLogoUrl } from "../chains";

interface ChainLogoProps {
  chain: string;
  name: string;
  className?: string;
}

/** Chain logo on a white plate; the size comes from className. */
export function ChainLogo({ chain, name, className = "h-10 w-23" }: ChainLogoProps) {
  const logoUrl = getChainLogoUrl(chain);

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-lg bg-white p-1 text-sm font-semibold text-board",
        className,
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
