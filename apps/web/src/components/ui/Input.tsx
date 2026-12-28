import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "min-h-12 w-full rounded-lg border border-bar bg-panel px-4 focus:outline-2 focus:outline-ink",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
