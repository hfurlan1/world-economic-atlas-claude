import type { Metadata } from "next";
import Link from "next/link";
import { SOURCES } from "@/config/sources";
import { ARCHETYPE_IDS } from "@/config/taxonomy";
import { TopNav } from "@/components/layout/TopNav";
import { ArchetypeCatalog } from "@/components/methodology/ArchetypeCatalog";
import { DimensionCatalog } from "@/components/methodology/DimensionCatalog";
import { IndicatorCatalog } from "@/components/methodology/IndicatorCatalog";
import { MethodSection } from "@/components/methodology/MethodSection";
import { StructuralRuleCatalog } from "@/components/methodology/StructuralRuleCatalog";
import {
  classificationsUpdatedOn,
  getAllEntities,
  indicatorYearRange,
  indicatorsUpdatedOn,
} from "@/lib/data/atlasData";
import { OLDER_DATA_YEARS } from "@/lib/format/entity";

export const metadata: Metadata = {
  title: "About / Methodology — World Economic Atlas",
  description: "How the World Economic Atlas classifies economies: archetypes, dimensions, indicators, rules and sources.",
};

const CONTENTS = [
  ["kinds-of-information", "Three kinds of information"],
  ["dimensions", "Classification dimensions"],
  ["archetypes", "Economic archetypes"],
  ["indicators", "Indicators"],
  ["trade", "Trade lists"],
  ["structural-notes", "Strengths and vulnerabilities"],
  ["sources", "Sources"],
  ["limitations", "Limitations"],
] as const;

/**
 * Methodology page (MASTER_SPEC §13, P1). Every list on this page is rendered
 * from the same configuration the map and profiles use (src/config/), so the
 * documentation cannot drift from the implementation.
 */
export default function AboutPage() {
  const entityCount = getAllEntities().length;
  return (
    <div className="flex h-full flex-col">
      <TopNav />
      <main id="main" className="flex-1 overflow-y-auto" data-testid="methodology">
        <article className="mx-auto max-w-3xl px-6 py-14">
          <h1 className="font-serif text-4xl text-ink">About and Methodology</h1>
          <p className="mt-6 leading-relaxed text-ink-muted">
            World Economic Atlas is an educational and analytical map of {entityCount} countries and territories. It
            shows how each economy is organised — its political system, economic system and productive structure — and
            groups economies into {ARCHETYPE_IDS.length} economic archetypes. Every number shows its source and reference
            year, and missing data is always marked as missing.
          </p>
          <p className="mt-3 text-xs text-ink-faint">
            Classifications reviewed {classificationsUpdatedOn ?? "—"} · World Bank release {indicatorsUpdatedOn}
          </p>

          <nav aria-label="Methodology sections" className="mt-8">
            <ol className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              {CONTENTS.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-ink-muted transition-colors hover:text-ink">
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <MethodSection id="kinds-of-information" title="Three kinds of information">
            <p>The atlas keeps three kinds of information apart, and labels each one:</p>
            <dl className="space-y-3">
              <div>
                <dt className="text-ink">Official statistics</dt>
                <dd>Population, GDP, HDI, trade composition and other indicators, taken unchanged from the World Bank, UNDP and IMF.</dd>
              </div>
              <div>
                <dt className="text-ink">Documented institutional classifications</dt>
                <dd>
                  Political regime type (measured by V-Dem) and constitutional structure (as documented by the CIA World
                  Factbook), mapped to a fixed vocabulary.
                </dd>
              </div>
              <div>
                <dt className="text-ink">Analytical classifications</dt>
                <dd>
                  Economic archetypes, economic system and productive structure. These are the project&apos;s own
                  judgement, made from the evidence above, with a written rationale, a review status and a review date for
                  every entity. They are interpretations, not official statistics.
                </dd>
              </div>
            </dl>
          </MethodSection>

          <MethodSection id="dimensions" title="Classification dimensions">
            <p>
              Each entity is described on three independent dimensions. A country can be a democracy with a state-led
              economy, or an autocracy with a liberal market — the dimensions are never inferred from one another.
            </p>
            <DimensionCatalog />
          </MethodSection>

          <MethodSection id="archetypes" title="Economic archetypes">
            <p>
              Every classified entity has exactly one primary archetype, which sets its color on the map, and up to two
              secondary archetypes for important additional features. An entity stays unclassified when it has no resident
              economy or when the evidence is not enough to choose; the reason is shown in its panel.
            </p>
            <ArchetypeCatalog />
          </MethodSection>

          <MethodSection id="indicators" title="Indicators">
            <p>
              Values come from the World Bank&apos;s World Development Indicators unless stated otherwise. Each indicator
              keeps its own most recent year between {indicatorYearRange[0]} and {indicatorYearRange[1]}; values{" "}
              {OLDER_DATA_YEARS} or more years older than the snapshot are marked as older data. Where the World Bank has
              no value, population and GDP fall back to the IMF World Economic Outlook (historical years only, never
              projections). Groups of shares — the three sectors, and the five export product groups — always come from
              one common year, so they describe the same economy at the same time.
            </p>
            <IndicatorCatalog />
          </MethodSection>

          <MethodSection id="trade" title="Trade lists">
            <p>
              The main export and import goods and partners on each profile are the CIA World Factbook&apos;s own lists
              (top five by value), with the year the Factbook gives. A few lists are undated in the source; they are
              shown as such. Partner names are kept as the source writes them.
            </p>
          </MethodSection>

          <MethodSection id="structural-notes" title="Structural strengths and vulnerabilities">
            <p>
              The profile lists strengths and vulnerabilities generated automatically from the indicators, using the fixed
              thresholds below. A note appears only when every value it needs is available (summed values must share one
              year), and each note shows the value, year and source that triggered it. The notes flag notable features;
              they are not a rating. Except for the UNDP HDI tiers, the thresholds are project conventions.
            </p>
            <StructuralRuleCatalog />
          </MethodSection>

          <MethodSection id="sources" title="Sources">
            <ul className="space-y-2">
              {Object.values(SOURCES).map((source) => (
                <li key={source.id}>
                  <span className="text-ink">{source.name}</span>
                  {source.url.startsWith("http") && (
                    <a href={source.url} className="ml-2 text-xs text-ink-faint underline decoration-line-strong underline-offset-2 hover:text-ink-muted" rel="noreferrer" target="_blank">
                      {new URL(source.url).hostname}
                    </a>
                  )}
                </li>
              ))}
              <li>
                <span className="text-ink">Natural Earth</span> — country and territory boundaries (public domain)
              </li>
            </ul>
          </MethodSection>

          <MethodSection id="limitations" title="Limitations">
            <ul className="list-disc space-y-2 pl-5 marker:text-ink-faint">
              <li>Archetypes simplify: many economies combine several models, which secondary archetypes only partly capture.</li>
              <li>
                Small territories are often missing from international datasets; their values may be older, come from
                another source, or be unavailable.
              </li>
              <li>
                World Bank product groups follow the SITC: cut diamonds and precious stones count as manufactures, and
                re-exports count as exports.
              </li>
              <li>Tourism receipts skip the pandemic years 2020–2021, so the latest value can be several years old.</li>
              <li>Historical context is planned and will be written and reviewed region by region.</li>
              <li>
                Boundaries follow Natural Earth and do not imply any position on disputed territories. See{" "}
                <Link href="/" className="text-ink underline decoration-line-strong underline-offset-2 hover:decoration-accent">
                  the map
                </Link>{" "}
                for each entity&apos;s documented status.
              </li>
            </ul>
          </MethodSection>
        </article>
      </main>
    </div>
  );
}
