import { ARCHETYPES, UNCLASSIFIED, UNCLASSIFIED_INFO } from "@/config/taxonomy";
import { getEntity, primaryArchetypeOf } from "@/lib/data/atlasData";
import { ArchetypeSwatch } from "@/components/atlas/ArchetypeSwatch";
import type { MapHover } from "./WorldMap";

type MapTooltipProps = {
  hover: MapHover;
  /** True when the entity does not match the active filters (it is faded on the map). */
  outsideFilters: boolean;
};

/** Small label that follows the cursor: entity name and its primary archetype. */
export function MapTooltip({ hover, outsideFilters }: MapTooltipProps) {
  const entity = getEntity(hover.id);
  const archetypeId = primaryArchetypeOf(hover.id);
  const archetypeName = archetypeId === UNCLASSIFIED ? UNCLASSIFIED_INFO.name : ARCHETYPES[archetypeId].name;

  return (
    <div
      className="pointer-events-none absolute z-10 rounded-sm border border-line-strong bg-surface/95 px-2.5 py-1.5 shadow-lg shadow-black/30"
      style={{ left: hover.x + 14, top: hover.y + 14 }}
      role="tooltip"
    >
      <p className="text-sm text-ink">{entity?.name ?? hover.id}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
        <ArchetypeSwatch archetype={archetypeId} />
        {archetypeName}
      </p>
      {outsideFilters && <p className="mt-0.5 text-[10px] text-ink-faint">Outside current filters</p>}
    </div>
  );
}
