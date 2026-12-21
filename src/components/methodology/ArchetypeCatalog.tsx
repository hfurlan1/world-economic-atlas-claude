import { ARCHETYPE_IDS, ARCHETYPES, UNCLASSIFIED, UNCLASSIFIED_INFO } from "@/config/taxonomy";
import { ArchetypeSwatch } from "@/components/atlas/ArchetypeSwatch";
import { countByPrimaryArchetype, getEntity } from "@/lib/data/atlasData";

/** Every economic archetype with its color, definition, criteria, examples and number of entities. */
export function ArchetypeCatalog() {
  const counts = countByPrimaryArchetype();
  return (
    <ol className="divide-y divide-line" data-testid="archetype-catalog">
      {ARCHETYPE_IDS.map((id) => {
        const archetype = ARCHETYPES[id];
        return (
          <li key={id} className="py-5" data-archetype={id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="flex items-center gap-2 text-base text-ink">
                <ArchetypeSwatch archetype={id} />
                <span className="tabular text-ink-faint">{archetype.code}</span>
                {archetype.name}
              </h3>
              <span className="tabular text-xs text-ink-faint">
                {counts[id]} {counts[id] === 1 ? "entity" : "entities"} as primary archetype
              </span>
            </div>
            <p className="mt-2 text-sm text-ink-muted">{archetype.description}</p>
            <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink-muted marker:text-ink-faint">
              {archetype.criteria.map((criterion) => (
                <li key={criterion}>{criterion}</li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-ink-faint">
              Examples: {archetype.examples.map((example) => getEntity(example)?.name ?? example).join(", ")}
            </p>
          </li>
        );
      })}
      <li className="py-5" data-archetype={UNCLASSIFIED}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="flex items-center gap-2 text-base text-ink">
            <ArchetypeSwatch archetype={UNCLASSIFIED} />
            {UNCLASSIFIED_INFO.name}
          </h3>
          <span className="tabular text-xs text-ink-faint">{counts[UNCLASSIFIED]} entities</span>
        </div>
        <p className="mt-2 text-sm text-ink-muted">{UNCLASSIFIED_INFO.description}</p>
      </li>
    </ol>
  );
}
