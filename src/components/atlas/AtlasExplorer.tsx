"use client";

import { useState } from "react";
import { getBoundary } from "@/lib/geo/boundaryIndex";
import { WorldMapLoader } from "@/components/map/MapLoader";
import { MapTooltip } from "@/components/map/MapTooltip";
import type { MapHover } from "@/components/map/WorldMap";

/**
 * Holds the explorer's interactive state (which entity is selected or
 * hovered) and connects the map with the panels around it.
 */
export function AtlasExplorer() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hover, setHover] = useState<MapHover | null>(null);
  const selected = selectedId ? getBoundary(selectedId) : undefined;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <WorldMapLoader selectedId={selectedId} onSelect={setSelectedId} onHover={setHover} />
      {hover && <MapTooltip hover={hover} />}

      {/* Temporary selection readout — replaced by the country side panel in Phase 4. */}
      <div className="pointer-events-none absolute bottom-10 left-4" aria-live="polite" data-testid="selection">
        {selected && (
          <div className="rounded-md border border-line bg-surface/90 px-4 py-3 backdrop-blur-md">
            <p className="text-[10px] tracking-widest text-ink-faint uppercase">Selected</p>
            <p className="font-serif text-xl text-ink">{selected.geoName}</p>
          </div>
        )}
      </div>
    </div>
  );
}
