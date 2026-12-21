"use client";

import { useMemo } from "react";
import { PanelLeftClose, RotateCcw } from "lucide-react";
import type { PrimaryArchetype } from "@/config/taxonomy";
import { EXPLORE_PANEL_WIDTH } from "@/config/layout";
import { classificationsUpdatedOn, indicatorsUpdatedOn } from "@/lib/data/atlasData";
import {
  countActiveFilters,
  optionCounts,
  toggleFilterValue,
  type FilterableEntity,
  type FilterGroup,
  type FilterState,
} from "@/lib/filters/filterEntities";
import { ActiveFilterChips } from "./ActiveFilterChips";
import { FilterOptionList } from "./FilterOptionList";
import { FILTER_GROUP_OPTIONS } from "./filterOptions";
import { FilterSection } from "./FilterSection";
import { SearchBox } from "./SearchBox";

type ExplorePanelProps = {
  entities: FilterableEntity[];
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onReset: () => void;
  visibleCount: number;
  highlightedArchetype: PrimaryArchetype | null;
  onHighlightArchetype: (archetype: PrimaryArchetype | null) => void;
  onSelect: (id: string) => void;
  onCollapse: () => void;
  /** Phones: the panel spans the map's width and sits above the country sheet. */
  fullWidth?: boolean;
};

/**
 * Left panel of the explorer (MASTER_SPEC §8–9): search, result summary,
 * active filters and the four filter groups. The archetype group doubles as
 * the map legend — hovering an item highlights it, ticking it filters.
 */
export function ExplorePanel({
  entities,
  filters,
  onFiltersChange,
  onReset,
  visibleCount,
  highlightedArchetype,
  onHighlightArchetype,
  onSelect,
  onCollapse,
  fullWidth = false,
}: ExplorePanelProps) {
  const activeCount = countActiveFilters(filters);

  const counts = useMemo(() => {
    const result = {} as Record<FilterGroup, Record<string, number>>;
    for (const [group, { options }] of Object.entries(FILTER_GROUP_OPTIONS) as [
      FilterGroup,
      { options: { id: string }[] },
    ][]) {
      result[group] = optionCounts(
        entities,
        filters,
        group,
        options.map((option) => option.id),
      );
    }
    return result;
  }, [entities, filters]);

  const toggle = (group: FilterGroup) => (value: string) => onFiltersChange(toggleFilterValue(filters, group, value));

  const optionList = (group: FilterGroup) => (
    <FilterOptionList
      options={FILTER_GROUP_OPTIONS[group].options}
      selected={filters[group]}
      counts={counts[group]}
      onToggle={toggle(group)}
      testId={`filter-${group}`}
    />
  );

  return (
    <aside
      aria-label="Explore: search and filters"
      data-testid="explore-panel"
      className={`pointer-events-auto absolute flex flex-col overflow-hidden rounded-md border border-line bg-surface/95 shadow-xl shadow-black/30 backdrop-blur-md ${
        fullWidth ? "inset-2 z-20" : "top-4 bottom-4 left-4 z-10 max-w-[calc(100%-2rem)]"
      }`}
      style={fullWidth ? undefined : { width: EXPLORE_PANEL_WIDTH }}
    >
      <div className="space-y-3 px-4 pt-4 pb-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg text-ink">Explore</h2>
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Hide explore panel"
            title="Hide panel"
            className="flex h-7 w-7 items-center justify-center rounded-sm text-ink-faint hover:bg-surface-raised hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
          >
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <SearchBox onSelect={onSelect} />

        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-ink-muted" aria-live="polite" data-testid="visible-count">
              Showing <span className="tabular text-ink">{visibleCount}</span> of{" "}
              <span className="tabular">{entities.length}</span> entities
            </p>
            <button
              type="button"
              onClick={onReset}
              disabled={activeCount === 0}
              data-testid="reset-filters"
              className="flex items-center gap-1 text-[11px] text-accent hover:text-ink disabled:cursor-default disabled:text-ink-faint"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
              Reset all
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain">
        <FilterSection
          title="Economic archetype"
          activeCount={filters.archetypes.length}
          defaultOpen
          testId="section-archetypes"
        >
          <FilterOptionList
            options={FILTER_GROUP_OPTIONS.archetypes.options}
            selected={filters.archetypes}
            counts={counts.archetypes}
            onToggle={toggle("archetypes")}
            withSwatches
            highlighted={highlightedArchetype}
            onHighlight={onHighlightArchetype}
            testId="archetype-legend"
          />
          <label className="mt-2 flex cursor-pointer items-center gap-2 px-2 text-[11px] text-ink-muted">
            <input
              type="checkbox"
              checked={filters.includeSecondary}
              onChange={(event) =>
                onFiltersChange({
                  ...filters,
                  includeSecondary: event.target.checked,
                })
              }
              data-testid="include-secondary"
              className="h-3.5 w-3.5 accent-[var(--color-accent)]"
            />
            Also match secondary archetypes
          </label>
        </FilterSection>

        <FilterSection
          title="Political system"
          activeCount={filters.regimeTypes.length + filters.institutionalStructures.length}
          testId="section-political"
        >
          <h4 className="px-2 pt-1 pb-1 text-[11px] text-ink-faint">Regime type (V-Dem)</h4>
          {optionList("regimeTypes")}
          <h4 className="px-2 pt-3 pb-1 text-[11px] text-ink-faint">Institutional structure</h4>
          {optionList("institutionalStructures")}
        </FilterSection>

        <FilterSection title="Economic system" activeCount={filters.economicSystems.length} testId="section-economic">
          {optionList("economicSystems")}
        </FilterSection>

        <FilterSection
          title="Productive structure"
          activeCount={filters.productiveStructures.length}
          testId="section-productive"
        >
          {optionList("productiveStructures")}
        </FilterSection>

        <p className="border-t border-line px-4 py-3 text-[10px] leading-relaxed text-ink-faint">
          Archetypes, economic system and productive structure are analytical classifications made by the atlas; entities marked Unclassified have none.
        </p>
      </div>

      {/* Below the lists, so adding a chip never shifts the option under the pointer. */}
      {visibleCount === 0 && (
        <p className="border-t border-line px-4 py-2.5 text-xs text-ink-muted" data-testid="no-results">
          No entity matches all active filters. Remove a filter or reset.
        </p>
      )}
      <ActiveFilterChips filters={filters} onRemove={(group, value) => toggle(group)(value)} />

      <footer className="space-y-0.5 border-t border-line px-4 py-2.5 text-[10px] leading-snug text-ink-faint">
        <p>
          Map color: <span className="text-ink-muted">primary economic archetype</span>
        </p>
        <p data-testid="data-reference">
          Classifications updated {classificationsUpdatedOn ?? "—"}
          <br />
          Indicators: World Bank release{" "}
          {indicatorsUpdatedOn}
        </p>
      </footer>
    </aside>
  );
}
