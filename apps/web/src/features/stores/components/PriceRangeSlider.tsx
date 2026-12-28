"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatCount, formatPrice } from "@/lib/format";

interface PriceRangeSliderProps {
  min: number;
  max: number;
  value: [number | undefined, number | undefined];
  onChange: (range: [number | undefined, number | undefined]) => void;
}

const STEPS = 1000;

// Prices span 2 to 25 000 грн, so the scale is logarithmic: a linear slider
// would put almost every product into its first few pixels.
const toPrice = (t: number, min: number, max: number) =>
  Math.round(min * Math.pow(max / min, t / STEPS) * 100) / 100;
const toStep = (price: number, min: number, max: number) =>
  Math.round((Math.log(price / min) / Math.log(max / min)) * STEPS);

export function PriceRangeSlider({ min, max, value, onChange }: PriceRangeSliderProps) {
  const lo = Math.max(min, 0.01);
  const [from, setFrom] = useState(value[0] ?? lo);
  const [to, setTo] = useState(value[1] ?? max);

  // Follow the URL when it changes from outside (reset, back button).
  const [prop, setProp] = useState(value);
  if (prop[0] !== value[0] || prop[1] !== value[1]) {
    setProp(value);
    setFrom(value[0] ?? lo);
    setTo(value[1] ?? max);
  }

  // Only reach the URL when the user lets go, not on every pixel of a drag.
  const commit = () =>
    onChange([from > lo ? from : undefined, to < max ? to : undefined]);

  const thumb =
    "pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent " +
    "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 " +
    "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ink " +
    "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 " +
    "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-ink";

  const left = (toStep(from, lo, max) / STEPS) * 100;
  const right = 100 - (toStep(to, lo, max) / STEPS) * 100;

  return (
    <div className="space-y-2">
      <div className="relative isolate h-5">
        <div className="absolute inset-x-0 top-2 h-1 rounded-full bg-line" />
        <div
          className="absolute top-2 h-1 rounded-full bg-muted"
          style={{ left: `${left}%`, right: `${right}%` }}
        />
        <input
          type="range"
          aria-label="Мінімальна ціна"
          min={0}
          max={STEPS}
          value={toStep(from, lo, max)}
          onChange={(e) => setFrom(Math.min(toPrice(+e.target.value, lo, max), to))}
          onPointerUp={commit}
          onKeyUp={commit}
          // On top in the right half: where both thumbs meet at the end, only this one can move.
          className={cn(thumb, left > 50 && "z-10")}
        />
        <input
          type="range"
          aria-label="Максимальна ціна"
          min={0}
          max={STEPS}
          value={toStep(to, lo, max)}
          onChange={(e) => setTo(Math.max(toPrice(+e.target.value, lo, max), from))}
          onPointerUp={commit}
          onKeyUp={commit}
          className={thumb}
        />
      </div>
      <div className="flex justify-between text-sm text-muted">
        <span>{formatPrice(from)}</span>
        <span>{to >= max ? `${formatCount(max)} і більше` : formatPrice(to)}</span>
      </div>
    </div>
  );
}
