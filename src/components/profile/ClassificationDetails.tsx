import type { ReactNode } from "react";
import {
  ECONOMIC_SYSTEMS,
  INSTITUTIONAL_STRUCTURES,
  PRODUCTIVE_STRUCTURES,
  REGIME_FORMS,
  REGIME_TYPES,
} from "@/config/dimensions";
import { getSource } from "@/config/sources";
import { ARCHETYPES, UNCLASSIFIED, UNCLASSIFIED_INFO } from "@/config/taxonomy";
import type { AnalyticalClassification, InstitutionalClassification } from "@/types/atlas";
import { SourceLine, SubHeading } from "./ProfileSection";

/** A classification value with its definition underneath. */
function Definition({ term, value, description, detail }: { term: string; value: ReactNode; description?: string; detail?: ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] text-ink-muted">{term}</dt>
      <dd className="mt-1">
        <p className="text-sm text-ink">{value}</p>
        {description && <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{description}</p>}
        {detail && <p className="mt-1 text-[10px] text-ink-faint">{detail}</p>}
      </dd>
    </div>
  );
}

/** Archetype, rationale, economic system and productive structure (the project's analytical classification). */
export function AnalyticalSummary({ analytical }: { analytical: AnalyticalClassification | null }) {
  const primary = analytical?.primaryArchetype ?? UNCLASSIFIED;
  const info = primary === UNCLASSIFIED ? UNCLASSIFIED_INFO : ARCHETYPES[primary];
  const system = analytical?.economicSystem ? ECONOMIC_SYSTEMS.byId[analytical.economicSystem] : null;

  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-[3fr_2fr]">
      <div>
        <SubHeading>Main economic characteristics</SubHeading>
        <p className="text-sm text-ink">{info.name}</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">{info.description}</p>
        {analytical && (
          <p className="mt-4 text-sm leading-relaxed text-ink" data-testid="rationale">
            {analytical.rationale}
          </p>
        )}
        {analytical && (
          <SourceLine>
            {analytical.sources.map((id) => getSource(id)?.shortName ?? id).join(", ")} · {analytical.status}{" "}
            {analytical.reviewDate}
          </SourceLine>
        )}
      </div>
      <dl className="space-y-5">
        <Definition
          term="Economic system"
          value={system ? system.label : <span className="text-ink-faint italic">Not classified</span>}
          description={system?.description}
        />
        <Definition
          term="Productive structure"
          value={
            analytical && analytical.productiveStructure.length > 0 ? (
              analytical.productiveStructure.map((id) => PRODUCTIVE_STRUCTURES.byId[id].label).join(", ")
            ) : (
              <span className="text-ink-faint italic">Not classified</span>
            )
          }
        />
      </dl>
    </div>
  );
}

/** Regime type and forms (measured) and constitutional structure (documented), with sources. */
export function PoliticalDetails({ institutional }: { institutional: InstitutionalClassification }) {
  const { politicalRegime: regime, institutionalStructure: structure } = institutional;
  const regimeType = REGIME_TYPES.byId[regime.regimeType];
  const structureInfo = INSTITUTIONAL_STRUCTURES.byId[structure.value];
  const measured = regime.source !== null;

  return (
    <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2" data-testid="political-details">
      <Definition
        term="Political regime"
        value={<span className={measured ? "" : "text-ink-faint italic"}>{regimeType.label}</span>}
        description={regimeType.description}
        detail={measured ? `${regime.year} · ${getSource(regime.source)?.shortName}${regime.note ? ` · ${regime.note}` : ""}` : regime.note}
      />
      <Definition
        term="Institutional structure"
        value={structureInfo.label}
        description={structureInfo.description}
        detail={
          <>
            {getSource(structure.source)?.shortName}
            {structure.sourceText && <> · source wording: “{structure.sourceText}”</>}
          </>
        }
      />
      {regime.regimeForms.map((form) => (
        <Definition key={form} term="Regime form" value={REGIME_FORMS.byId[form].label} description={REGIME_FORMS.byId[form].description} />
      ))}
    </dl>
  );
}
