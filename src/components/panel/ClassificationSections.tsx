import {
  ECONOMIC_SYSTEMS,
  INSTITUTIONAL_STRUCTURES,
  PRODUCTIVE_STRUCTURES,
  REGIME_FORMS,
  REGIME_TYPES,
} from "@/config/dimensions";
import { getSource } from "@/config/sources";
import { ARCHETYPES, UNCLASSIFIED, UNCLASSIFIED_INFO } from "@/config/taxonomy";
import { ArchetypeSwatch } from "@/components/atlas/ArchetypeSwatch";
import type { AnalyticalClassification, InstitutionalClassification } from "@/types/atlas";
import { Fact, PanelSection } from "./PanelSection";

/** Primary and secondary economic archetypes, with the project's review status. */
export function ArchetypeSection({ analytical }: { analytical: AnalyticalClassification | null }) {
  const primary = analytical?.primaryArchetype ?? UNCLASSIFIED;
  const info = primary === UNCLASSIFIED ? UNCLASSIFIED_INFO : ARCHETYPES[primary];

  return (
    <PanelSection title="Economic archetype" testId="archetype-section">
      <p className="flex items-center gap-2 text-base text-ink">
        <ArchetypeSwatch archetype={primary} />
        <span>{info.name}</span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-ink-muted">{info.description}</p>
      {analytical && primary === UNCLASSIFIED && (
        <p className="mt-2 text-xs leading-relaxed text-ink" data-testid="unclassified-reason">
          {analytical.rationale}
        </p>
      )}

      {analytical && analytical.secondaryArchetypes.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] text-ink-faint">Secondary</p>
          <ul className="mt-1 space-y-1">
            {analytical.secondaryArchetypes.map((id) => (
              <li key={id} className="flex items-center gap-2 text-sm text-ink-muted">
                <ArchetypeSwatch archetype={id} />
                {ARCHETYPES[id].name}
              </li>
            ))}
          </ul>
        </div>
      )}

      {analytical && (
        <p className="mt-3 text-[10px] text-ink-faint">
          Analytical classification · {analytical.status} {analytical.reviewDate}
        </p>
      )}
    </PanelSection>
  );
}

/** Regime type, regime forms and constitutional structure (sourced). */
export function PoliticalSection({ institutional }: { institutional: InstitutionalClassification }) {
  const { politicalRegime: regime, institutionalStructure: structure } = institutional;
  const regimeSource = getSource(regime.source);
  const structureSource = getSource(structure.source);
  const measured = regime.source !== null;

  return (
    <PanelSection title="Political and institutional structure" testId="political-section">
      <dl>
        <Fact
          label="Political regime"
          detail={measured ? `${regime.year} · ${regimeSource?.shortName}` : regime.note}
        >
          <span className={measured ? "" : "text-ink-faint italic"} title={REGIME_TYPES.byId[regime.regimeType].description}>
            {REGIME_TYPES.byId[regime.regimeType].label}
          </span>
        </Fact>
        {regime.regimeForms.length > 0 && (
          <Fact label="Regime form">{regime.regimeForms.map((form) => REGIME_FORMS.byId[form].label).join(", ")}</Fact>
        )}
        <Fact
          label="Institutional structure"
          detail={structureSource ? structureSource.shortName : undefined}
        >
          <span title={structure.sourceText ? `Source wording: ${structure.sourceText}` : undefined}>
            {INSTITUTIONAL_STRUCTURES.byId[structure.value].label}
          </span>
        </Fact>
      </dl>
      {measured && regime.note && <p className="mt-1 text-[10px] text-ink-faint">{regime.note}</p>}
    </PanelSection>
  );
}

/** Economic system, productive structure tags and the rationale of the classification. */
export function EconomicSystemFacts({ analytical }: { analytical: AnalyticalClassification | null }) {
  if (!analytical || analytical.economicSystem === null) {
    return <p className="text-sm text-ink-faint italic">Economic system and productive structure not classified.</p>;
  }
  return (
    <>
      <dl>
        <Fact label="Economic system">{ECONOMIC_SYSTEMS.byId[analytical.economicSystem].label}</Fact>
        <Fact label="Productive structure">
          {analytical.productiveStructure.map((id) => PRODUCTIVE_STRUCTURES.byId[id].label).join(", ")}
        </Fact>
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-ink-muted" data-testid="rationale">
        {analytical.rationale}
      </p>
    </>
  );
}
