import Link from "next/link";

type NavItem = {
  label: string;
  href?: string;
  /** Items without an href are shown as upcoming features. */
  upcoming?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Global Overview", href: "/" },
  { label: "Compare", upcoming: true },
  { label: "About / Methodology", href: "/about" },
];

/**
 * Thin top bar that floats over the map. Kept intentionally minimal so the
 * map remains the dominant visual element.
 */
export function TopNav() {
  return (
    <header className="pointer-events-auto flex h-14 items-center justify-between border-b border-line bg-ocean/80 px-5 backdrop-blur-md">
      <Link href="/" className="flex items-baseline gap-2">
        <span className="font-serif text-xl tracking-tight text-ink">
          World Economic Atlas
        </span>
      </Link>

      <nav aria-label="Main">
        <ul className="flex items-center gap-6 text-sm">
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              {item.href ? (
                <Link
                  href={item.href}
                  className="text-ink-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="cursor-default text-ink-faint"
                  title="Planned for a future release"
                >
                  {item.label}
                  {item.upcoming && (
                    <span className="ml-1.5 text-[10px] uppercase tracking-widest">
                      soon
                    </span>
                  )}
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
