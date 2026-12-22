interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
}

const MIN_QUANTITY = 1;

export function QuantityStepper({ quantity, onChange }: QuantityStepperProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= MIN_QUANTITY}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-sm disabled:opacity-30"
      >
        −
      </button>
      <span className="w-6 text-center text-sm">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-sm"
      >
        +
      </button>
    </div>
  );
}
