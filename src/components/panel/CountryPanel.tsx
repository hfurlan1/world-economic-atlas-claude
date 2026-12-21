"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Maximize2, X } from "lucide-react";
import { MAIN_INDICATORS } from "@/config/indicators";
import { SIDE_PANEL_WIDTH } from "@/config/layout";
import { getProfile, indicatorsUpdatedOn } from "@/lib/data/atlasData";
import { IndicatorList } from "@/components/atlas/IndicatorList";
import { ArchetypeSection, EconomicSystemFacts, PoliticalSection } from "./ClassificationSections";
import { EntityHeader } from "./EntityHeader";
import { PanelSection } from "./PanelSection";
import { SectorBars } from "./SectorBars";

type CountryPanelProps = {
  entityId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
};

/**
 * Contextual side panel for the selected country or territory
 * (MASTER_SPEC §10). Floats over the right side of the map, which stays
 * visible and interactive. The camera leaves room for it (src/lib/map/camera.ts).
 */
export function CountryPanel({ entityId, onSelect, onClose }: CountryPanelProps) {
  const profile = getProfile(entityId);
  const scrollRef = useRef<HTMLDivElement>(null);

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
      className="pointer-events-auto absolute top-4 right-4 bottom-4 flex max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-md border border-line bg-surface/95 shadow-xl shadow-black/30 backdrop-blur-md"
      style={{ width: SIDE_PANEL_WIDTH }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close panel"
        title="Close (Esc)"
        className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-sm bg-surface text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
      >
        <X className="h-4 w-4" strokeWidth={1.5} />
      </button>

      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
        <EntityHeader entity={entity} onSelect={onSelect} />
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
