interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
}

const MIN_QUANTITY = 1;
const BUTTON_CLASS = "h-10 w-11 text-xl hover:text-accent disabled:opacity-40 disabled:hover:text-ink";

export function QuantityStepper({ quantity, onChange }: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center rounded-full border border-muted">
      <button
        type="button"
        aria-label="Менше"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= MIN_QUANTITY}
        className={BUTTON_CLASS}
      >
        −
      </button>
      <span className="min-w-4 text-center font-semibold">{quantity}</span>
      <button
        type="button"
        aria-label="Більше"
        onClick={() => onChange(quantity + 1)}
        className={BUTTON_CLASS}
      >
        +
      </button>
    </div>
  );
}
