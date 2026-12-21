"use client";

import { Check } from "lucide-react";
import type { PrimaryArchetype } from "@/config/taxonomy";
import { ArchetypeSwatch } from "@/components/atlas/ArchetypeSwatch";
import type { FilterOption } from "./filterOptions";

type FilterOptionListProps = {
  options: FilterOption[];
  selected: string[];
  /** Entities each option would show, given the other active filters. */
  counts: Record<string, number>;
  onToggle: (id: string) => void;
  /** Archetype list only: draws the color swatch and reports hover / focus. */
  withSwatches?: boolean;
  onHighlight?: (id: PrimaryArchetype | null) => void;
  highlighted?: string | null;
  testId?: string;
};

/**
 * Checkbox-like list of filter values with their counts. Options that would
 * show no entity are faded but stay usable, so a selection can be undone.
 */
export function FilterOptionList({
  options,
  selected,
  counts,
  onToggle,
  withSwatches = false,
  onHighlight,
  highlighted = null,
  testId,
}: FilterOptionListProps) {
  return (
    <ul data-testid={testId} onMouseLeave={() => onHighlight?.(null)}>
      {options.map((option) => {
        const isSelected = selected.includes(option.id);
        const count = counts[option.id] ?? 0;
        const isEmpty = count === 0 && !isSelected;
        const isFaded = (highlighted !== null && highlighted !== option.id) || isEmpty;
        return (
          <li key={option.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              title={option.description}
              onClick={() => onToggle(option.id)}
              onMouseEnter={() => onHighlight?.(option.id as PrimaryArchetype)}
              onFocus={() => onHighlight?.(option.id as PrimaryArchetype)}
              onBlur={() => onHighlight?.(null)}
              data-option={option.id}
              className={`flex w-full items-center gap-2.5 rounded-sm px-2 py-1 text-left text-xs transition-opacity hover:bg-surface-raised focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent ${
                highlighted === option.id ? "bg-surface-raised" : ""
              } ${isFaded ? "opacity-45" : ""}`}
            >
              <span
                aria-hidden="true"
                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
                  isSelected ? "border-accent bg-accent text-ocean" : "border-line-strong"
                }`}
              >
                {isSelected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
              </span>
              {withSwatches && <ArchetypeSwatch archetype={option.id as PrimaryArchetype} />}
              <span className={`flex-1 ${isSelected ? "text-ink" : "text-ink-muted"}`}>{option.label}</span>
              <span className="tabular text-[10px] text-ink-faint">{count}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
