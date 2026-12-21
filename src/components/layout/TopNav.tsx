import Link from "next/link";

type NavItem = {
  label: string;
  /** Shorter label for phones. */
  shortLabel?: string;
  href?: string;
  /** Items without an href are shown as upcoming features. */
  upcoming?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Global Overview", shortLabel: "Map", href: "/" },
  { label: "Compare", upcoming: true },
  { label: "About / Methodology", shortLabel: "About", href: "/about" },
];

/**
 * Thin top bar that floats over the map. Kept intentionally minimal so the
 * map remains the dominant visual element.
 */
export function TopNav() {
  return (
    <header className="pointer-events-auto flex h-14 items-center justify-between gap-4 border-b border-line bg-ocean/80 px-4 backdrop-blur-md sm:px-5">
      <Link href="/" className="flex items-baseline gap-2">
        <span className="font-serif text-lg tracking-tight whitespace-nowrap text-ink sm:text-xl">
          World Economic Atlas
        </span>
      </Link>

      <nav aria-label="Main">
        <ul className="flex items-center gap-4 text-sm sm:gap-6">
          {NAV_ITEMS.map((item) => (
            // Upcoming items are hidden on phones, where space is short.
            <li key={item.label} className={item.upcoming ? "hidden md:block" : undefined}>
              {item.href ? (
                <Link
                  href={item.href}
                  className="whitespace-nowrap text-ink-muted transition-colors hover:text-ink"
                >
                  {item.shortLabel ? (
                    <>
                      <span className="sm:hidden">{item.shortLabel}</span>
                      <span className="hidden sm:inline">{item.label}</span>
                    </>
                  ) : (
                    item.label
                  )}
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
