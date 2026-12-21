"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type FilterSectionProps = {
  title: string;
  /** Number of selected values in the section, shown when it is collapsed. */
  activeCount: number;
  defaultOpen?: boolean;
  children: ReactNode;
  testId?: string;
};

/** Collapsible block of the explore panel holding one filter group. */
export function FilterSection({ title, activeCount, defaultOpen = false, children, testId }: FilterSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-t border-line" data-testid={testId}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
      >
        <span className="text-[10px] tracking-widest text-ink-faint uppercase">{title}</span>
        <span className="flex items-center gap-2">
          {activeCount > 0 && (
            <span className="tabular rounded-sm bg-accent/15 px-1.5 text-[10px] text-accent">{activeCount}</span>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 text-ink-faint transition-transform ${open ? "" : "-rotate-90"}`}
            strokeWidth={1.5}
          />
        </span>
      </button>
      {open && <div className="px-2 pb-3">{children}</div>}
    </section>
  );
}
