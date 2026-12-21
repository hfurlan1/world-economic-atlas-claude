import { ECONOMIC_SYSTEMS, INSTITUTIONAL_STRUCTURES, PRODUCTIVE_STRUCTURES, REGIME_TYPES } from "@/config/dimensions";
import { ARCHETYPE_LIST, UNCLASSIFIED, UNCLASSIFIED_INFO } from "@/config/taxonomy";
import type { FilterGroup } from "@/lib/filters/filterEntities";

export type FilterOption = { id: string; label: string; description: string; code?: string };

/** Display labels and options of every filter group, in display order. */
export const FILTER_GROUP_OPTIONS: Record<FilterGroup, { title: string; options: FilterOption[] }> = {
  archetypes: {
    title: "Economic archetype",
    options: [
      ...ARCHETYPE_LIST.map(({ id, code, name, description }) => ({ id, code, label: name, description })),
      { id: UNCLASSIFIED, code: "—", label: UNCLASSIFIED_INFO.name, description: UNCLASSIFIED_INFO.description },
    ],
  },
  regimeTypes: { title: "Regime type", options: REGIME_TYPES.list },
  institutionalStructures: { title: "Institutional structure", options: INSTITUTIONAL_STRUCTURES.list },
  economicSystems: { title: "Economic system", options: ECONOMIC_SYSTEMS.list },
  productiveStructures: { title: "Productive structure", options: PRODUCTIVE_STRUCTURES.list },
};

export function filterOptionLabel(group: FilterGroup, id: string): string {
  return FILTER_GROUP_OPTIONS[group].options.find((option) => option.id === id)?.label ?? id;
}
