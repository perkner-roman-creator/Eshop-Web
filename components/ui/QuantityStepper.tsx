"use client";

import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { MAX_QUANTITY } from "@/lib/cart-store";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  compact?: boolean;
}

export function QuantityStepper({ value, onChange, min = 1, compact = false }: QuantityStepperProps) {
  const size = compact ? "h-8 w-8" : "h-11 w-11";

  return (
    <div className="inline-flex items-center rounded-full border border-line bg-paper">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Snížit počet kusů"
        className={`${size} grid place-items-center rounded-full text-stone transition hover:text-ink disabled:opacity-30`}
      >
        <MinusIcon width={compact ? 14 : 16} height={compact ? 14 : 16} />
      </button>
      <span className={`${compact ? "w-6 text-sm" : "w-8"} text-center font-medium tabular-nums`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(MAX_QUANTITY, value + 1))}
        disabled={value >= MAX_QUANTITY}
        aria-label="Zvýšit počet kusů"
        className={`${size} grid place-items-center rounded-full text-stone transition hover:text-ink disabled:opacity-30`}
      >
        <PlusIcon width={compact ? 14 : 16} height={compact ? 14 : 16} />
      </button>
    </div>
  );
}
