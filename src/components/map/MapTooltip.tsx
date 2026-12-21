import type { MapHover } from "./WorldMap";

/** Small label that follows the cursor over the map. */
export function MapTooltip({ hover }: { hover: MapHover }) {
  return (
    <div
      className="pointer-events-none absolute z-10 rounded-sm border border-line-strong bg-surface/95 px-2.5 py-1.5 text-sm text-ink shadow-lg shadow-black/30"
      style={{ left: hover.x + 14, top: hover.y + 14 }}
      role="tooltip"
    >
      {hover.name}
    </div>
  );
}
