"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { PrimaryArchetype } from "@/config/taxonomy";
import { BOTTOM_SHEET_SHARE, EXPLORE_PANEL_WIDTH, PANEL_MARGIN, SIDE_PANEL_WIDTH } from "@/config/layout";
import { getFilterableEntities } from "@/lib/data/atlasData";
import { EMPTY_FILTERS, countActiveFilters, matchesFilters, type FilterState } from "@/lib/filters/filterEntities";
import type { MapInsets } from "@/lib/map/camera";
import { WorldMapLoader } from "@/components/map/MapLoader";
import { MapTooltip } from "@/components/map/MapTooltip";
import type { MapHover } from "@/components/map/WorldMap";
import { ExplorePanel } from "@/components/explore/ExplorePanel";
import { CountryPanel } from "@/components/panel/CountryPanel";
import { useLayoutMode } from "./useLayoutMode";
import { useSelectionInUrl } from "./useSelectionInUrl";

const FILTERABLE_ENTITIES = getFilterableEntities();

/**
 * Holds the explorer's interactive state (selection, hover, filters,
 * highlighted archetype) and connects the map with the panels around it.
 */
export function AtlasExplorer() {
  const mode = useLayoutMode();
  const [selectedId, setSelectedId] = useSelectionInUrl();
  const [hover, setHover] = useState<MapHover | null>(null);
  const [highlightedArchetype, setHighlightedArchetype] = useState<PrimaryArchetype | null>(null);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  // The user's own choice to open or close the explore panel; null = the default for the layout mode.
  const [exploreChoice, setExploreChoice] = useState<boolean | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const height = useElementHeight(rootRef);

  // Default: closed on phones; on tablets it gives way to a selected country (src/config/layout.ts).
  const exploreOpen = exploreChoice ?? (mode === "wide" || (mode === "compact" && !selectedId));

  /** Selecting a country on a narrow screen folds the explore panel so the country panel and map stay visible. */
  const selectEntity = (id: string | null) => {
    setSelectedId(id);
    if (id && mode !== "wide") setExploreChoice(false);
  };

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

  const insets: MapInsets =
    mode === "phone"
      ? // On phones the explore panel covers the map while open; the country panel is a bottom sheet.
        { left: 0, right: 0, bottom: selectedId ? Math.round(height * BOTTOM_SHEET_SHARE) : 0 }
      : {
          left: exploreOpen ? EXPLORE_PANEL_WIDTH + PANEL_MARGIN : 0,
          right: selectedId ? SIDE_PANEL_WIDTH + PANEL_MARGIN : 0,
          bottom: 0,
        };

  const activeCount = countActiveFilters(filters);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden">
      {/* Order in the document = keyboard (Tab) order: search and filters first, then the map, then the
          country panel. Panels float above the map through z-index, not through document order. */}
      {exploreOpen ? (
        <ExplorePanel
          entities={FILTERABLE_ENTITIES}
          filters={filters}
          onFiltersChange={setFilters}
          onReset={() => setFilters(EMPTY_FILTERS)}
          visibleCount={matchingIds.size}
          highlightedArchetype={highlightedArchetype}
          onHighlightArchetype={setHighlightedArchetype}
          onSelect={selectEntity}
          fullWidth={mode === "phone"}
          onCollapse={() => {
            setHighlightedArchetype(null);
            setExploreChoice(false);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setExploreChoice(true)}
          data-testid="open-explore"
          className="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-md border border-line bg-surface/95 px-3 py-2 text-xs text-ink shadow-lg shadow-black/30 backdrop-blur-md hover:border-line-strong focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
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

      <WorldMapLoader
        selectedId={selectedId}
        dimmedIds={dimmedIds}
        insets={insets}
        onSelect={selectEntity}
        onHover={setHover}
      />
      {hover && <MapTooltip hover={hover} outsideFilters={!matchingIds.has(hover.id)} />}

      {selectedId && (
        <CountryPanel
          entityId={selectedId}
          variant={mode === "phone" ? "sheet" : "side"}
          onSelect={selectEntity}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

/** Height of an element in pixels, kept up to date as it resizes (0 before the first measurement). */
function useElementHeight(ref: React.RefObject<HTMLElement | null>): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return height;
}
