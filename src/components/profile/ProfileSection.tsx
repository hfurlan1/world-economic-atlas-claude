import type { ReactNode } from "react";
import { sectionTitle, type ProfileSectionId } from "./sections";

type ProfileSectionProps = { id: ProfileSectionId; children: ReactNode; aside?: ReactNode };

/** One titled section of the full profile, separated from the previous one by a hairline rule. */
export function ProfileSection({ id, children, aside }: ProfileSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6 border-t border-line py-10" data-testid={`profile-${id}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={`${id}-title`} className="font-serif text-2xl text-ink">
          {sectionTitle(id)}
        </h2>
        {aside}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A small uppercase heading inside a profile section. */
export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mb-3 text-[10px] tracking-widest text-ink-faint uppercase">{children}</h3>;
}

/** Quiet line naming the source and year of the block above it. */
export function SourceLine({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[10px] leading-snug text-ink-faint">{children}</p>;
}
