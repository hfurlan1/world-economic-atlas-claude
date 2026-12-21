"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { PrimaryArchetype } from "@/config/taxonomy";
import { EXPLORE_PANEL_WIDTH, PANEL_MARGIN, SIDE_PANEL_WIDTH } from "@/config/layout";
import { getFilterableEntities } from "@/lib/data/atlasData";
import { EMPTY_FILTERS, countActiveFilters, matchesFilters, type FilterState } from "@/lib/filters/filterEntities";
import type { MapInsets } from "@/lib/map/camera";
import { WorldMapLoader } from "@/components/map/MapLoader";
import { MapTooltip } from "@/components/map/MapTooltip";
import type { MapHover } from "@/components/map/WorldMap";
import { ExplorePanel } from "@/components/explore/ExplorePanel";
import { CountryPanel } from "@/components/panel/CountryPanel";
import { useSelectionInUrl } from "./useSelectionInUrl";

const FILTERABLE_ENTITIES = getFilterableEntities();

/**
 * Holds the explorer's interactive state (selection, hover, filters,
 * highlighted archetype) and connects the map with the panels around it.
 */
export function AtlasExplorer() {
  const [selectedId, setSelectedId] = useSelectionInUrl();
  const [hover, setHover] = useState<MapHover | null>(null);
  const [highlightedArchetype, setHighlightedArchetype] = useState<PrimaryArchetype | null>(null);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [exploreOpen, setExploreOpen] = useState(true);

  const matchingIds = useMemo(
    () => new Set(FILTERABLE_ENTITIES.filter((entity) => matchesFilters(entity, filters)).map((entity) => entity.id)),
    [filters],
  );

  // Faded on the map: outside the filters, or outside the archetype under the pointer in the legend.
  const dimmedIds = useMemo(() => {
    const dimmed = new Set<string>();
    for (const entity of FILTERABLE_ENTITIES) {
      const outsideHighlight = highlightedArchetype !== null && entity.primaryArchetype !== highlightedArchetype;
      if (!matchingIds.has(entity.id) || outsideHighlight) dimmed.add(entity.id);
    }
    return dimmed;
  }, [matchingIds, highlightedArchetype]);

  const insets: MapInsets = {
    left: exploreOpen ? EXPLORE_PANEL_WIDTH + PANEL_MARGIN : 0,
    right: selectedId ? SIDE_PANEL_WIDTH + PANEL_MARGIN : 0,
  };

  const activeCount = countActiveFilters(filters);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <WorldMapLoader
        selectedId={selectedId}
        dimmedIds={dimmedIds}
        insets={insets}
        onSelect={setSelectedId}
        onHover={setHover}
      />
      {hover && <MapTooltip hover={hover} outsideFilters={!matchingIds.has(hover.id)} />}

      {exploreOpen ? (
        <ExplorePanel
          entities={FILTERABLE_ENTITIES}
          filters={filters}
          onFiltersChange={setFilters}
          onReset={() => setFilters(EMPTY_FILTERS)}
          visibleCount={matchingIds.size}
          highlightedArchetype={highlightedArchetype}
          onHighlightArchetype={setHighlightedArchetype}
          onSelect={setSelectedId}
          onCollapse={() => {
            setHighlightedArchetype(null);
            setExploreOpen(false);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setExploreOpen(true)}
          data-testid="open-explore"
          className="absolute top-4 left-4 flex items-center gap-2 rounded-md border border-line bg-surface/95 px-3 py-2 text-xs text-ink shadow-lg shadow-black/30 backdrop-blur-md hover:border-line-strong focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
          Explore
          {activeCount > 0 && (
            <span className="tabular rounded-sm bg-accent/15 px-1.5 text-[10px] text-accent">
              {matchingIds.size} of {FILTERABLE_ENTITIES.length}
            </span>
          )}
        </button>
      )}

      {selectedId && <CountryPanel entityId={selectedId} onSelect={setSelectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
