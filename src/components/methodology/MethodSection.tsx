import type { ReactNode } from "react";

type MethodSectionProps = { id: string; title: string; children: ReactNode };

/** A titled section of the methodology page. */
export function MethodSection({ id, title, children }: MethodSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6 border-t border-line py-10">
      <h2 id={`${id}-title`} className="font-serif text-2xl text-ink">
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-muted">{children}</div>
    </section>
  );
}
