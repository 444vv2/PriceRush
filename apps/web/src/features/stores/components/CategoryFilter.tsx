"use client";

import { useState } from "react";
import { plural } from "@/lib/format";
import type { FacetCount } from "../api";
import { PRODUCT_TYPE_LABELS, byTypeOrder } from "../product-types";
import { FilterCheckbox } from "./FilterCheckbox";

interface CategoryFilterProps {
  types: FacetCount[];
  selected: string[];
  onChange: (types: string[]) => void;
}

const VISIBLE = 8;

export function CategoryFilter({ types, selected, onChange }: CategoryFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const sorted = [...types].sort((a, b) => byTypeOrder(a.value, b.value));
  // A ticked category stays in sight even when the list is folded.
  const shown = sorted.filter(
    (type, index) => isExpanded || index < VISIBLE || selected.includes(type.value),
  );
  const hiddenCount = sorted.length - shown.length;

  return (
    <div>
      {shown.map(({ value, count }) => (
        <FilterCheckbox
          key={value}
          label={PRODUCT_TYPE_LABELS[value] ?? value}
          count={count}
          checked={selected.includes(value)}
          onChange={(checked) =>
            onChange(checked ? [...selected, value] : selected.filter((type) => type !== value))
          }
        />
      ))}
      {(hiddenCount > 0 || isExpanded) && sorted.length > VISIBLE && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className="min-h-11 underline underline-offset-4 hover:text-muted"
        >
          {isExpanded
            ? "Згорнути"
            : `Ще ${hiddenCount} ${plural(hiddenCount, ["категорія", "категорії", "категорій"])}`}
        </button>
      )}
    </div>
  );
}
