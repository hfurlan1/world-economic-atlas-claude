import {
  ECONOMIC_SYSTEMS,
  INSTITUTIONAL_STRUCTURES,
  PRODUCTIVE_STRUCTURES,
  REGIME_FORMS,
  REGIME_TYPES,
  type DimensionOption,
} from "@/config/dimensions";

type Group = { title: string; source: string; options: readonly DimensionOption<string>[] };

const GROUPS: Group[] = [
  { title: "A. Political regime type", source: "Measured — V-Dem Regimes of the World", options: REGIME_TYPES.list },
  { title: "A. Regime form", source: "Documented — derived from the CIA World Factbook wording", options: REGIME_FORMS.list },
  { title: "A. Institutional structure", source: "Documented — CIA World Factbook", options: INSTITUTIONAL_STRUCTURES.list },
  { title: "B. Economic system", source: "Analytical — project classification", options: ECONOMIC_SYSTEMS.list },
  { title: "C. Productive structure", source: "Analytical — project classification", options: PRODUCTIVE_STRUCTURES.list },
];

/** The values of the three classification dimensions, with their definitions. */
export function DimensionCatalog() {
  return (
    <div className="space-y-8" data-testid="dimension-catalog">
      {GROUPS.map((group) => (
        <div key={group.title}>
          <h3 className="text-base text-ink">{group.title}</h3>
          <p className="text-[11px] text-ink-faint">{group.source}</p>
          <dl className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-2">
            {group.options.map((option) => (
              <div key={option.id}>
                <dt className="text-sm text-ink">{option.label}</dt>
                <dd className="text-xs leading-relaxed text-ink-muted">{option.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
