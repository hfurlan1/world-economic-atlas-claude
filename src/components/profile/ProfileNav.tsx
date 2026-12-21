import { PROFILE_SECTIONS } from "./sections";

/** In-page table of contents; stays in view while the profile scrolls (wide screens only). */
export function ProfileNav() {
  return (
    <nav aria-label="Profile sections" className="sticky top-8 hidden lg:block">
      <p className="mb-3 text-[10px] tracking-widest text-ink-faint uppercase">On this page</p>
      <ol className="space-y-2 border-l border-line">
        {PROFILE_SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="-ml-px block border-l border-transparent pl-3 text-xs leading-snug text-ink-muted transition-colors hover:border-accent hover:text-ink"
            >
              {section.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
