"use client";

import { useState } from "react";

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
    "pointer-events-none absolute inset-x-0 top-0 h-2 w-full appearance-none bg-transparent " +
    "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 " +
    "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-green-600 " +
    "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 " +
    "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-green-600";

  const left = (toStep(from, lo, max) / STEPS) * 100;
  const right = 100 - (toStep(to, lo, max) / STEPS) * 100;

  return (
    <div className="space-y-2">
      <div className="relative h-2">
        <div className="absolute inset-0 rounded-full bg-gray-200" />
        <div
          className="absolute h-2 rounded-full bg-green-500"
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
          className={thumb}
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
      <div className="flex justify-between text-xs text-gray-500">
        <span>{from.toFixed(2)} грн</span>
        <span>{to >= max ? `${max.toLocaleString("uk-UA")}+` : to.toFixed(2)} грн</span>
      </div>
    </div>
  );
}
