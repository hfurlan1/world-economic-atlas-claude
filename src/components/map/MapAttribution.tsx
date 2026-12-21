/** Credits for the map data, shown discreetly in the bottom-right corner. */
export function MapAttribution() {
  return (
    <p className="pointer-events-auto absolute right-4 bottom-3 text-[11px] text-ink-faint">
      Boundaries ©{" "}
      <a
        href="https://www.naturalearthdata.com/"
        target="_blank"
        rel="noreferrer"
        className="underline decoration-line-strong underline-offset-2 hover:text-ink-muted"
      >
        Natural Earth
      </a>
    </p>
  );
}
