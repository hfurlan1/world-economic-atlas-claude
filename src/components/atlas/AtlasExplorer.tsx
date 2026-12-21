"use client";

import { useState } from "react";
import type { PrimaryArchetype } from "@/config/taxonomy";
import { WorldMapLoader } from "@/components/map/MapLoader";
import { MapTooltip } from "@/components/map/MapTooltip";
import type { MapHover } from "@/components/map/WorldMap";
import { CountryPanel } from "@/components/panel/CountryPanel";
import { ArchetypeLegend } from "./ArchetypeLegend";

/**
 * Holds the explorer's interactive state (selected / hovered entity,
 * highlighted archetype) and connects the map with the panels around it.
 */
export function AtlasExplorer() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hover, setHover] = useState<MapHover | null>(null);
  const [highlightedArchetype, setHighlightedArchetype] = useState<PrimaryArchetype | null>(null);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <WorldMapLoader
        selectedId={selectedId}
        highlightedArchetype={highlightedArchetype}
        onSelect={setSelectedId}
        onHover={setHover}
      />
      {hover && <MapTooltip hover={hover} />}

      <div className="absolute bottom-10 left-4">
        <ArchetypeLegend highlighted={highlightedArchetype} onHighlight={setHighlightedArchetype} />
      </div>

      {selectedId && <CountryPanel entityId={selectedId} onSelect={setSelectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
