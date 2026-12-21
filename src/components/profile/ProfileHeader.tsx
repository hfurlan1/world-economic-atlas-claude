import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ARCHETYPES, UNCLASSIFIED, UNCLASSIFIED_INFO } from "@/config/taxonomy";
import { ArchetypeSwatch } from "@/components/atlas/ArchetypeSwatch";
import { Flag } from "@/components/panel/Flag";
import { getEntity } from "@/lib/data/atlasData";
import { SOVEREIGNTY_LABELS, parentRelation } from "@/lib/format/entity";
import type { AnalyticalClassification, Entity } from "@/types/atlas";

type ProfileHeaderProps = { entity: Entity; analytical: AnalyticalClassification | null };

/** Name, flag, status, geography and archetypes of the profiled entity (MASTER_SPEC §10, country header). */
export function ProfileHeader({ entity, analytical }: ProfileHeaderProps) {
  const parent = entity.parentId ? getEntity(entity.parentId) : undefined;
  const relation = parentRelation(entity);
  const primary = analytical?.primaryArchetype ?? UNCLASSIFIED;
  const primaryInfo = primary === UNCLASSIFIED ? UNCLASSIFIED_INFO : ARCHETYPES[primary];

  return (
    <header className="pb-10">
      <Link
        href={`/?country=${entity.id}`}
        className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors hover:text-ink"
        data-testid="back-to-map"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        Back to map
      </Link>

      <div className="mt-6 flex items-start gap-4">
        <Flag code={entity.flagCode} name={entity.name} />
        <div className="min-w-0">
          <h1 className="font-serif text-4xl leading-tight text-ink">{entity.name}</h1>
          {entity.officialName && entity.officialName !== entity.name && (
            <p className="mt-1 text-sm text-ink-faint">{entity.officialName}</p>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm text-ink-muted" data-testid="sovereignty">
        {(!parent || entity.sovereignty === "other-non-sovereign") && SOVEREIGNTY_LABELS[entity.sovereignty]}
        {parent && relation && (
          <>
            {entity.sovereignty === "other-non-sovereign" ? ` · ${relation.toLowerCase()} ` : `${relation} `}
            <Link
              href={`/country/${parent.id}`}
              className="text-ink underline decoration-line-strong underline-offset-2 hover:decoration-accent"
            >
              {parent.name}
            </Link>
          </>
        )}
        {" · "}
        {entity.capital ? `Capital ${entity.capital}` : "No capital listed"}
        {" · "}
        {entity.subregion === entity.continent ? entity.continent : `${entity.subregion}, ${entity.continent}`}
      </p>
      {entity.sovereigntyNote && <p className="mt-1 text-xs leading-snug text-ink-faint">{entity.sovereigntyNote}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2" data-testid="profile-archetypes">
        <p className="flex items-center gap-2 text-base text-ink">
          <ArchetypeSwatch archetype={primary} />
          {primaryInfo.name}
        </p>
        {analytical?.secondaryArchetypes.map((id) => (
          <p key={id} className="flex items-center gap-2 text-sm text-ink-muted">
            <ArchetypeSwatch archetype={id} />
            {ARCHETYPES[id].name}
            <span className="text-[10px] tracking-widest text-ink-faint uppercase">secondary</span>
          </p>
        ))}
      </div>
    </header>
  );
}
