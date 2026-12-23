import Image from "next/image";
import { cn } from "@/lib/cn";

interface ProductPhotoProps {
  imageUrl: string | null;
  size: number;
  className?: string;
}

/** Product photo on a white plate. The product name is always next to it, so alt is empty. */
export function ProductPhoto({ imageUrl, size, className }: ProductPhotoProps) {
  return (
    <span
      className={cn("grid shrink-0 place-items-center overflow-hidden rounded-[10px] bg-white", className)}
      style={{ width: size, height: size, padding: size * 0.06 }}
    >
      {imageUrl && (
        <Image
          src={imageUrl}
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-contain"
        />
      )}
    </span>
  );
}
