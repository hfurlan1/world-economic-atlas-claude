import { notFound } from "next/navigation";
import {
  EXPORT_COMPOSITION_INDICATORS,
  INDICATOR_IDS,
  PROFILE_INDICATOR_IDS,
  SECTOR_INDICATORS,
  getIndicatorDefinition,
  type AnyIndicatorId,
} from "@/config/indicators";
import { getSource } from "@/config/sources";
import { STRUCTURAL_NOTE_RULES } from "@/config/structuralNotes";
import { IndicatorList } from "@/components/atlas/IndicatorList";
import { AnalyticalSummary, PoliticalDetails } from "./ClassificationDetails";
import { IndicatorGrid } from "./IndicatorGrid";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileSection, SourceLine, SubHeading } from "./ProfileSection";
import { ShareBarChart, type ShareBarDatum } from "./ShareBarChart";
import { StructuralNotes } from "./StructuralNotes";
import { TradeLists } from "./TradeLists";
import { getProfile, indicatorsUpdatedOn } from "@/lib/data/atlasData";
import { getFullIndicators, getTradeProfile } from "@/lib/data/profileData";
import { evaluateStructuralNotes } from "@/lib/profile/structuralNotes";
import type { FullIndicators } from "@/types/atlas";

/** Bars for a group of shares, or null when the group is unavailable. */
function shareData(indicators: FullIndicators, ids: AnyIndicatorId[]): { data: ShareBarDatum[]; year: number | null; source: string } | null {
  const first = indicators[ids[0]];
  if (first.status !== "available") return null;
  const data = ids.map((id) => {
    const definition = getIndicatorDefinition(id);
    return { id, label: definition.shortLabel, value: indicators[id].value ?? 0, description: definition.description };
  });
  return { data, year: first.year, source: getSource(first.source)?.shortName ?? String(first.source) };
}

function Unavailable({ children }: { children: string }) {
  return <p className="text-sm text-ink-faint italic">{children}</p>;
}

type CountryProfileProps = { params: Promise<{ id: string }> };

/**
 * The content of a full country or territory profile (MASTER_SPEC §10, expanded profile).
 * Reads the route parameter itself, so the page shell around it can be prefetched once
 * and reused for every country (instant navigation; see the page).
 */
export async function CountryProfile({ params }: CountryProfileProps) {
  const { id } = await params;
  const profile = getProfile(id);
  const indicators = getFullIndicators(id);
  const trade = getTradeProfile(id);
  if (!profile || !indicators || !trade) notFound();

  const { entity, institutional, analytical } = profile;
  const sectors = shareData(indicators, SECTOR_INDICATORS);
  const exportsByGroup = shareData(indicators, EXPORT_COMPOSITION_INDICATORS);
  const notes = evaluateStructuralNotes(STRUCTURAL_NOTE_RULES, (indicatorId) => indicators[indicatorId]);

  return (
    <>
      <ProfileHeader entity={entity} analytical={analytical} />

      <ProfileSection id="economic-overview">
        <AnalyticalSummary analytical={analytical} />
        <div className="mt-8">
          <IndicatorGrid indicators={indicators} ids={["gdp", "gdpGrowth", "inflation", "unemployment"]} />
        </div>
      </ProfileSection>

      <ProfileSection id="political-structure">
        <PoliticalDetails institutional={institutional} />
      </ProfileSection>

      <ProfileSection id="productive-structure">
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-[3fr_2fr]">
          <div data-testid="sector-chart">
            <SubHeading>Value added by sector</SubHeading>
            {sectors ? (
              <>
                <ShareBarChart data={sectors.data} title={`Value added by sector, % of GDP, ${sectors.year}`} labelWidth={110} />
                <SourceLine>
                  % of GDP · {sectors.year} · {sectors.source}. Shares do not sum to 100 %: net taxes on products are excluded.
                </SourceLine>
              </>
            ) : (
              <Unavailable>Sector data unavailable</Unavailable>
            )}
          </div>
          <div>
            <SubHeading>Within the economy</SubHeading>
            <IndicatorList indicators={indicators} ids={["manufacturingShare", "resourceRents"]} />
          </div>
        </div>
      </ProfileSection>

      <ProfileSection id="international-trade">
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-[3fr_2fr]">
          <div data-testid="export-composition-chart">
            <SubHeading>Merchandise exports by product group</SubHeading>
            {exportsByGroup ? (
              <>
                <ShareBarChart
                  data={exportsByGroup.data}
                  title={`Merchandise exports by product group, %, ${exportsByGroup.year}`}
                  labelWidth={170}
                />
                <SourceLine>
                  % of merchandise exports · {exportsByGroup.year} · {exportsByGroup.source}. The remainder is goods
                  not classified in these groups. Services are not included.
                </SourceLine>
              </>
            ) : (
              <Unavailable>Export composition unavailable</Unavailable>
            )}
          </div>
          <div>
            <SubHeading>Openness and specialisation</SubHeading>
            <IndicatorList indicators={indicators} ids={["exportsShare", "importsShare", "tourismReceipts", "highTechExports"]} />
          </div>
        </div>
        <div className="mt-10">
          <TradeLists trade={trade} />
        </div>
      </ProfileSection>

      <ProfileSection id="demographics">
        <IndicatorGrid indicators={indicators} ids={["population", "populationGrowth", "urbanShare", "lifeExpectancy"]} />
      </ProfileSection>

      <ProfileSection id="economic-development">
        <IndicatorGrid indicators={indicators} ids={["hdi", "gdpPerCapita"]} />
        <div className="mt-8">
          <SubHeading>External income and financing</SubHeading>
          <IndicatorGrid indicators={indicators} ids={["remittances", "aidReceived", "fdiInflows"]} />
        </div>
      </ProfileSection>

      <ProfileSection
        id="historical-context"
        aside={<span className="text-[10px] tracking-widest text-ink-faint uppercase">planned</span>}
      >
        <p className="max-w-2xl text-sm leading-relaxed text-ink-faint italic" data-testid="historical-planned">
          A concise historical summary is planned. It will be written region by region and reviewed before
          publication, so the atlas never shows unreviewed historical narrative.
        </p>
      </ProfileSection>

      <ProfileSection id="strengths-vulnerabilities">
        <StructuralNotes notes={notes} />
      </ProfileSection>

      <footer className="border-t border-line pt-6 pb-4 text-[10px] leading-relaxed text-ink-faint">
        Indicators: World Bank release {indicatorsUpdatedOn}, UNDP HDR 2026, IMF WEO where the World Bank has no
        value. Trade lists: CIA World Factbook. {INDICATOR_IDS.length + PROFILE_INDICATOR_IDS.length} indicators in total;
        every value shows its own reference year.
      </footer>
    </>
  );
}
