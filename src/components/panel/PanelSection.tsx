import type { ReactNode } from "react";

type PanelSectionProps = { title: string; children: ReactNode; testId?: string };

/** A titled section of the side panel, separated by a hairline rule. */
export function PanelSection({ title, children, testId }: PanelSectionProps) {
  return (
    <section className="border-t border-line px-5 py-4" data-testid={testId}>
      <h3 className="mb-2 text-[10px] tracking-widest text-ink-faint uppercase">{title}</h3>
      {children}
    </section>
  );
}

type FactProps = { label: string; children: ReactNode; detail?: ReactNode };

/** One label/value line, used for classifications and identity facts. */
export function Fact({ label, children, detail }: FactProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1">
      <dt className="shrink-0 text-xs text-ink-muted">{label}</dt>
      <dd className="text-right text-sm text-ink">
        {children}
        {detail && <span className="block text-[10px] text-ink-faint">{detail}</span>}
      </dd>
    </div>
  );
}
