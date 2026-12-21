import type {
  EconomicSystemId,
  InstitutionalStructureId,
  ProductiveStructureId,
  RegimeTypeId,
} from "@/config/dimensions";
import type { ArchetypeId, PrimaryArchetype } from "@/config/taxonomy";

/**
 * Filter logic of the explorer (MASTER_SPEC §8), kept free of React and of
 * the data files so it can be unit-tested (filterEntities.test.ts).
 *
 * Rules:
 * - Within one filter group, values are alternatives (OR):
 *   "State Capitalism" or "State Socialism".
 * - Between groups, every active group must match (AND):
 *   archetype AND regime type AND economic system…
 * - An empty group does not filter anything.
 */

/** The classification values of one entity that filters look at. */
export type FilterableEntity = {
  id: string;
  primaryArchetype: PrimaryArchetype;
  secondaryArchetypes: ArchetypeId[];
  regimeType: RegimeTypeId;
  institutionalStructure: InstitutionalStructureId;
  /** Null when the entity has no analytical classification. */
  economicSystem: EconomicSystemId | null;
  productiveStructure: ProductiveStructureId[];
};

export type FilterState = {
  archetypes: PrimaryArchetype[];
  /** Also match entities whose secondary archetypes include a selected archetype. */
  includeSecondary: boolean;
  regimeTypes: RegimeTypeId[];
  institutionalStructures: InstitutionalStructureId[];
  economicSystems: EconomicSystemId[];
  productiveStructures: ProductiveStructureId[];
};

/** Filter groups that hold a list of selected values. */
export type FilterGroup = Exclude<keyof FilterState, "includeSecondary">;

export const FILTER_GROUPS: FilterGroup[] = [
  "archetypes",
  "regimeTypes",
  "institutionalStructures",
  "economicSystems",
  "productiveStructures",
];

export const EMPTY_FILTERS: FilterState = {
  archetypes: [],
  includeSecondary: false,
  regimeTypes: [],
  institutionalStructures: [],
  economicSystems: [],
  productiveStructures: [],
};

function matchesGroup(entity: FilterableEntity, filters: FilterState, group: FilterGroup): boolean {
  const selected = filters[group] as string[];
  if (selected.length === 0) return true;
  switch (group) {
    case "archetypes":
      return (
        selected.includes(entity.primaryArchetype) ||
        (filters.includeSecondary && entity.secondaryArchetypes.some((id) => selected.includes(id)))
      );
    case "regimeTypes":
      return selected.includes(entity.regimeType);
    case "institutionalStructures":
      return selected.includes(entity.institutionalStructure);
    case "economicSystems":
      return entity.economicSystem !== null && selected.includes(entity.economicSystem);
    case "productiveStructures":
      return entity.productiveStructure.some((id) => selected.includes(id));
  }
}

/** True when the entity passes every active filter group. */
export function matchesFilters(entity: FilterableEntity, filters: FilterState, skipGroup?: FilterGroup): boolean {
  return FILTER_GROUPS.every((group) => group === skipGroup || matchesGroup(entity, filters, group));
}

export function countActiveFilters(filters: FilterState): number {
  return FILTER_GROUPS.reduce((total, group) => total + filters[group].length, 0);
}

/** Adds the value to the group, or removes it if already selected. */
export function toggleFilterValue(filters: FilterState, group: FilterGroup, value: string): FilterState {
  const current = filters[group] as string[];
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return { ...filters, [group]: next };
}

/**
 * How many entities each option of a group would show if it were selected,
 * given the other groups' filters ("faceted" counts).
 */
export function optionCounts(
  entities: FilterableEntity[],
  filters: FilterState,
  group: FilterGroup,
  options: string[],
): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(options.map((option) => [option, 0]));
  for (const entity of entities) {
    if (!matchesFilters(entity, filters, group)) continue;
    for (const option of options) {
      const single = { ...filters, [group]: [option] } as FilterState;
      if (matchesGroup(entity, single, group)) counts[option] += 1;
    }
  }
  return counts;
}
