"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Maximize2, X } from "lucide-react";
import { MAIN_INDICATORS } from "@/config/indicators";
import { BOTTOM_SHEET_SHARE, SIDE_PANEL_WIDTH } from "@/config/layout";
import { getProfile, indicatorsUpdatedOn } from "@/lib/data/atlasData";
import { IndicatorList } from "@/components/atlas/IndicatorList";
import { ArchetypeSection, EconomicSystemFacts, PoliticalSection } from "./ClassificationSections";
import { EntityHeader } from "./EntityHeader";
import { PanelSection } from "./PanelSection";
import { SectorBars } from "./SectorBars";

type CountryPanelProps = {
  entityId: string;
  /** "side": floating panel on the right (tablet, desktop). "sheet": bottom sheet (phones). */
  variant?: "side" | "sheet";
  onSelect: (id: string) => void;
  onClose: () => void;
};

/**
 * Contextual side panel for the selected country or territory
 * (MASTER_SPEC §10). Floats over the right side of the map, which stays
 * visible and interactive. The camera leaves room for it (src/lib/map/camera.ts).
 */
export function CountryPanel({ entityId, variant = "side", onSelect, onClose }: CountryPanelProps) {
  const profile = getProfile(entityId);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Phones: the sheet covers the lower half of the map, or almost all of it when expanded.
  const [expanded, setExpanded] = useState(false);
  const sheet = variant === "sheet";

  // A new selection starts at the top of the panel.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [entityId]);

  if (!profile) return null;
  const { entity, institutional, analytical, indicators } = profile;

  return (
    <aside
      aria-labelledby="country-panel-title"
      data-testid="country-panel"
      className={`pointer-events-auto absolute flex flex-col overflow-hidden rounded-md border border-line bg-surface/95 shadow-xl shadow-black/30 backdrop-blur-md ${
        sheet ? "inset-x-2 bottom-2 z-10" : "top-4 right-4 bottom-4 z-10 max-w-[calc(100%-2rem)]"
      }`}
      style={
        sheet ? { height: expanded ? "calc(100% - 1rem)" : `${BOTTOM_SHEET_SHARE * 100}%` } : { width: SIDE_PANEL_WIDTH }
      }
    >
      {sheet && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-label={expanded ? "Show less of the panel" : "Show more of the panel"}
          data-testid="sheet-toggle"
          className="absolute top-3 right-12 z-10 flex h-8 w-8 items-center justify-center rounded-sm bg-surface text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
        >
          {expanded ? <ChevronDown className="h-4 w-4" strokeWidth={1.5} /> : <ChevronUp className="h-4 w-4" strokeWidth={1.5} />}
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close panel"
        title="Close (Esc)"
        className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-sm bg-surface text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
      >
        <X className="h-4 w-4" strokeWidth={1.5} />
      </button>

      {/* Focusable so keyboard users can scroll the panel (WCAG: scrollable region must be reachable). */}
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label={`Details of ${profile.entity.name}`}
        className="flex-1 overflow-y-auto overscroll-contain focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-accent"
      >
        <EntityHeader entity={entity} onSelect={onSelect} twoActions={sheet} />
        <ArchetypeSection analytical={analytical} />
        <PanelSection title="Main indicators" testId="indicators-section">
          <IndicatorList indicators={indicators} ids={MAIN_INDICATORS} />
        </PanelSection>
        <PoliticalSection institutional={institutional} />
        <PanelSection title="Economic structure" testId="economy-section">
          <EconomicSystemFacts analytical={analytical} />
          <div className="mt-4">
            <SectorBars indicators={indicators} />
          </div>
        </PanelSection>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
        <p className="text-[10px] leading-snug text-ink-faint">Indicators: World Bank release {indicatorsUpdatedOn}</p>
        <Link
          href={`/country/${entity.id}`}
          data-testid="full-profile-link"
          className="flex shrink-0 items-center gap-1.5 rounded-sm text-xs text-ink-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
        >
          <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          Full profile
        </Link>
      </footer>
    </aside>
  );
}
