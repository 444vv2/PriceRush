import { MinusIcon, PlusIcon } from "@/components/layout/nav-icons";

interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
}

const MIN_QUANTITY = 1;
const BUTTON_CLASS = "grid h-10 w-10 place-items-center text-muted hover:text-ink disabled:opacity-40 disabled:hover:text-muted";

export function QuantityStepper({ quantity, onChange }: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-bar">
      <button
        type="button"
        aria-label="Менше"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= MIN_QUANTITY}
        className={BUTTON_CLASS}
      >
        <MinusIcon aria-hidden="true" className="h-4 w-4" />
      </button>
      <span className="min-w-6 text-center font-medium">{quantity}</span>
      <button
        type="button"
        aria-label="Більше"
        onClick={() => onChange(quantity + 1)}
        className={BUTTON_CLASS}
      >
        <PlusIcon aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}
