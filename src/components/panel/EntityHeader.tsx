import { getEntity } from "@/lib/data/atlasData";
import { SOVEREIGNTY_LABELS, parentRelation } from "@/lib/format/entity";
import type { Entity } from "@/types/atlas";
import { Flag } from "./Flag";
import { Fact } from "./PanelSection";

type EntityHeaderProps = {
  entity: Entity;
  /** Selecting the parent state from a territory's panel. */
  onSelect: (id: string) => void;
  /** Two buttons (expand and close) sit over the header on phones instead of one. */
  twoActions?: boolean;
};

/** Name, flag, legal status and basic geographic facts of an entity. */
export function EntityHeader({ entity, onSelect, twoActions = false }: EntityHeaderProps) {
  const parent = entity.parentId ? getEntity(entity.parentId) : undefined;
  const relation = parentRelation(entity);

  return (
    <header className="px-5 pt-5 pb-4">
      <div className={`flex items-start gap-3 ${twoActions ? "pr-20" : "pr-8"}`}>
        <Flag code={entity.flagCode} name={entity.name} />
        <div className="min-w-0">
          <h2 id="country-panel-title" className="font-serif text-2xl leading-tight text-ink">
            {entity.name}
          </h2>
          {entity.officialName && entity.officialName !== entity.name && (
            <p className="mt-0.5 text-xs text-ink-faint">{entity.officialName}</p>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-ink-muted" data-testid="sovereignty">
        {/* "Dependent territory of Denmark" already names the status; other entities show the status first. */}
        {(!parent || entity.sovereignty === "other-non-sovereign") && SOVEREIGNTY_LABELS[entity.sovereignty]}
        {parent && relation && (
          <>
            {entity.sovereignty === "other-non-sovereign" ? ` · ${relation.toLowerCase()} ` : `${relation} `}
            <button
              type="button"
              onClick={() => onSelect(parent.id)}
              className="text-ink underline decoration-line-strong underline-offset-2 hover:decoration-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
            >
              {parent.name}
            </button>
          </>
        )}
      </p>
      {entity.sovereigntyNote && <p className="mt-1 text-[11px] leading-snug text-ink-faint">{entity.sovereigntyNote}</p>}

      <dl className="mt-3">
        <Fact label="Capital" detail={entity.capitalNote}>
          {entity.capital ?? <span className="text-ink-faint italic">Not applicable or unavailable</span>}
        </Fact>
        <Fact label="Continent">{entity.continent}</Fact>
        <Fact label="Subregion">{entity.subregion}</Fact>
      </dl>
    </header>
  );
}
