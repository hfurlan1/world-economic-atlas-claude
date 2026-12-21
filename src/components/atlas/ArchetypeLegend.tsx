"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ARCHETYPE_LIST, UNCLASSIFIED, UNCLASSIFIED_INFO, type PrimaryArchetype } from "@/config/taxonomy";
import { countByPrimaryArchetype } from "@/lib/data/atlasData";
import { ArchetypeSwatch } from "./ArchetypeSwatch";

type ArchetypeLegendProps = {
  highlighted: PrimaryArchetype | null;
  onHighlight: (archetype: PrimaryArchetype | null) => void;
};

const COUNTS = countByPrimaryArchetype();

const ITEMS: { id: PrimaryArchetype; code: string; name: string; description: string }[] = [
  ...ARCHETYPE_LIST.map(({ id, code, name, description }) => ({ id, code, name, description })),
  { id: UNCLASSIFIED, code: "—", name: UNCLASSIFIED_INFO.name, description: UNCLASSIFIED_INFO.description },
];

/**
 * Legend of the economic archetypes. Hovering (or focusing) an item fades
 * out every entity of another archetype, so a color can always be checked
 * against its name — eleven hues cannot all be told apart by every reader.
 */
export function ArchetypeLegend({ highlighted, onHighlight }: ArchetypeLegendProps) {
  const [open, setOpen] = useState(true);

  return (
    <section
      aria-label="Map legend: economic archetypes"
      className="w-72 rounded-md border border-line bg-surface/90 backdrop-blur-md"
      onMouseLeave={() => onHighlight(null)}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
      >
        <span className="text-[10px] tracking-widest text-ink-faint uppercase">Economic archetype</span>
        <ChevronDown className={`h-3.5 w-3.5 text-ink-faint transition-transform ${open ? "" : "-rotate-90"}`} strokeWidth={1.5} />
      </button>

      {open && (
        <ul className="border-t border-line px-2 py-1.5" data-testid="archetype-legend">
          {ITEMS.map((item) => {
            const isActive = highlighted === item.id;
            const isFaded = highlighted !== null && !isActive;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  title={item.description}
                  onMouseEnter={() => onHighlight(item.id)}
                  onFocus={() => onHighlight(item.id)}
                  onBlur={() => onHighlight(null)}
                  data-archetype={item.id}
                  className={`flex w-full items-center gap-2.5 rounded-sm px-2 py-1 text-left text-xs transition-opacity focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent ${
                    isActive ? "bg-surface-raised" : ""
                  } ${isFaded ? "opacity-45" : ""}`}
                >
                  <span className="tabular w-4 text-[10px] text-ink-faint">{item.code}</span>
                  <ArchetypeSwatch archetype={item.id} />
                  <span className="flex-1 text-ink-muted">{item.name}</span>
                  <span className="tabular text-[10px] text-ink-faint">{COUNTS[item.id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
