import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "min-h-12 w-full rounded-lg border bg-panel px-4 focus:outline-2 focus:outline-ink",
        error
          ? "border-danger/60"
          : "border-bar",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
