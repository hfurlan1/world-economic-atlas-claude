"use client";

import { X } from "lucide-react";
import { FILTER_GROUPS, type FilterGroup, type FilterState } from "@/lib/filters/filterEntities";
import { filterOptionLabel } from "./filterOptions";

type ActiveFilterChipsProps = {
  filters: FilterState;
  onRemove: (group: FilterGroup, value: string) => void;
};

/** One removable chip per selected filter value. */
export function ActiveFilterChips({ filters, onRemove }: ActiveFilterChipsProps) {
  const chips = FILTER_GROUPS.flatMap((group) => (filters[group] as string[]).map((value) => ({ group, value })));
  if (chips.length === 0) return null;
  return (
    <div className="max-h-28 overflow-y-auto border-t border-line px-4 py-2.5">
      <h3 className="mb-1.5 text-[10px] tracking-widest text-ink-faint uppercase">Active filters</h3>
      <ul className="flex flex-wrap gap-1.5" aria-label="Active filters" data-testid="active-filters">
        {chips.map(({ group, value }) => {
          const label = filterOptionLabel(group, value);
          return (
            <li key={`${group}:${value}`}>
              <button
                type="button"
                onClick={() => onRemove(group, value)}
                aria-label={`Remove filter: ${label}`}
                className="flex items-center gap-1 rounded-sm border border-accent/30 bg-accent/10 py-0.5 pr-1 pl-2 text-[11px] text-ink hover:border-accent/60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
              >
                {label}
                <X className="h-3 w-3 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
