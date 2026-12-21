type MapStatusOverlayProps = { status: "loading" | "error" };

/** Covers the map area while it loads, or explains that it failed. */
export function MapStatusOverlay({ status }: MapStatusOverlayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-ocean" role="status" aria-live="polite">
      {status === "loading" ? (
        <p className="animate-pulse text-sm tracking-widest text-ink-faint uppercase">Loading map…</p>
      ) : (
        <div className="max-w-sm text-center">
          <p className="font-serif text-xl text-ink">The map could not be loaded.</p>
          <p className="mt-2 text-sm text-ink-muted">
            Your browser may not support WebGL, or the connection was interrupted. Please reload the page.
          </p>
        </div>
      )}
    </div>
  );
}
