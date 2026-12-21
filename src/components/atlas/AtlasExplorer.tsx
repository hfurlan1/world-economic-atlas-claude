"use client";

import { useState } from "react";
import { ARCHETYPES, UNCLASSIFIED, UNCLASSIFIED_INFO, type PrimaryArchetype } from "@/config/taxonomy";
import { MAIN_INDICATORS } from "@/config/indicators";
import { getEntity, getIndicators, primaryArchetypeOf } from "@/lib/data/atlasData";
import { WorldMapLoader } from "@/components/map/MapLoader";
import { MapTooltip } from "@/components/map/MapTooltip";
import type { MapHover } from "@/components/map/WorldMap";
import { ArchetypeLegend } from "./ArchetypeLegend";
import { ArchetypeSwatch } from "./ArchetypeSwatch";
import { IndicatorList } from "./IndicatorList";

/**
 * Holds the explorer's interactive state (selected / hovered entity,
 * highlighted archetype) and connects the map with the panels around it.
 */
export function AtlasExplorer() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hover, setHover] = useState<MapHover | null>(null);
  const [highlightedArchetype, setHighlightedArchetype] = useState<PrimaryArchetype | null>(null);
  const selected = selectedId ? getEntity(selectedId) : undefined;
  const selectedArchetype = selectedId ? primaryArchetypeOf(selectedId) : UNCLASSIFIED;
  const selectedIndicators = selectedId ? getIndicators(selectedId) : undefined;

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

      {/* Temporary selection readout — replaced by the country side panel in Phase 4. */}
      <div className="pointer-events-none absolute top-4 right-4" aria-live="polite" data-testid="selection">
        {selected && (
          <div className="w-72 rounded-md border border-line bg-surface/90 px-4 py-3 backdrop-blur-md">
            <p className="text-[10px] tracking-widest text-ink-faint uppercase">Selected</p>
            <p className="font-serif text-xl text-ink">{selected.name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
              <ArchetypeSwatch archetype={selectedArchetype} />
              {selectedArchetype === UNCLASSIFIED ? UNCLASSIFIED_INFO.name : ARCHETYPES[selectedArchetype].name}
            </p>
            {selectedIndicators && (
              <div className="mt-3 border-t border-line pt-1">
                <IndicatorList indicators={selectedIndicators} ids={MAIN_INDICATORS} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
