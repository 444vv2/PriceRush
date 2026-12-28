import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-board hover:bg-ink/85 disabled:opacity-60",
  outline:
    "border border-bar text-ink hover:border-muted disabled:opacity-60",
};

/** Also for links that look like a button. */
export const buttonClasses = (variant: ButtonVariant = "primary") =>
  cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed",
    variantClasses[variant],
  );

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", isLoading, disabled, className, children, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(buttonClasses(variant), className)}
      {...props}
    >
      {isLoading ? <Spinner /> : children}
    </button>
  ),
);
Button.displayName = "Button";

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}
