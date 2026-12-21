import entitiesJson from "@/data/entities/entities.json";
import institutionalJson from "@/data/classifications/institutional.json";
import analyticalJson from "@/data/classifications/analytical.json";
import indicatorsJson from "@/data/indicators/indicators.json";
import { ARCHETYPES, UNCLASSIFIED, type PrimaryArchetype } from "@/config/taxonomy";
import type { FilterableEntity } from "@/lib/filters/filterEntities";
import type {
  AnalyticalClassification,
  Entity,
  EntityId,
  EntityIndicators,
  EntityProfile,
  InstitutionalClassification,
} from "@/types/atlas";

/**
 * Data access layer: the only module that reads the data files.
 *
 * Components ask this module for entities and classifications instead of
 * importing JSON directly, so the storage can later move to a database
 * without touching the interface (TD-003). The file shapes are checked by
 * `npm run data:check`, which is why the casts below are safe.
 */

type EntitiesFile = { meta: { entityCount: number }; entities: Record<EntityId, Entity> };
type InstitutionalFile = { entities: Record<EntityId, InstitutionalClassification> };
type AnalyticalFile = { entities: Record<EntityId, AnalyticalClassification> };
type IndicatorsFile = {
  meta: {
    worldBank: { lastUpdated: string; codes: Record<string, string> };
    imf: { codes: Record<string, string> };
    yearRange: [number, number];
  };
  entities: Record<EntityId, EntityIndicators>;
};

const entities = (entitiesJson as unknown as EntitiesFile).entities;
const institutional = (institutionalJson as unknown as InstitutionalFile).entities;
const analytical = (analyticalJson as unknown as AnalyticalFile).entities;
const indicatorsFile = indicatorsJson as unknown as IndicatorsFile;
const indicators = indicatorsFile.entities;

/** Date of the World Bank release used for the indicator snapshot (the "data reference date"). */
export const indicatorsUpdatedOn = indicatorsFile.meta.worldBank.lastUpdated;

/** Most recent date on which an analytical classification was made or reviewed (ISO date), or null if none. */
export const classificationsUpdatedOn: string | null =
  Object.values(analytical)
    .map((item) => item.reviewDate)
    .filter((date): date is string => Boolean(date))
    .sort()
    .at(-1) ?? null;

/** World Bank WDI series code of each indicator (HDI comes from UNDP and has none). */
export const worldBankCodes: Readonly<Record<string, string>> = indicatorsFile.meta.worldBank.codes;

/** IMF WEO series used where the World Bank has no recent value. */
export const imfFallbackCodes: Readonly<Record<string, string>> = indicatorsFile.meta.imf.codes;

/** Earliest and latest reference years accepted for indicator values. */
export const indicatorYearRange = indicatorsFile.meta.yearRange;

/** Most recent year the indicator snapshot covers. */
export const latestIndicatorYear = indicatorsFile.meta.yearRange[1];

export function getEntity(id: EntityId): Entity | undefined {
  return entities[id];
}

export function getProfile(id: EntityId): EntityProfile | undefined {
  const entity = entities[id];
  if (!entity) return undefined;
  return { entity, institutional: institutional[id], analytical: analytical[id] ?? null, indicators: indicators[id] };
}

export function getIndicators(id: EntityId): EntityIndicators | undefined {
  return indicators[id];
}

export function getAllEntities(): Entity[] {
  return Object.values(entities);
}

/** The entity's primary archetype, or "unclassified". */
export function primaryArchetypeOf(id: EntityId): PrimaryArchetype {
  return analytical[id]?.primaryArchetype ?? UNCLASSIFIED;
}

/** Number of entities per primary archetype (including "unclassified"). */
export function countByPrimaryArchetype(): Record<PrimaryArchetype, number> {
  const counts = Object.fromEntries(
    [...Object.keys(ARCHETYPES), UNCLASSIFIED].map((key) => [key, 0]),
  ) as Record<PrimaryArchetype, number>;
  for (const id of Object.keys(entities)) counts[primaryArchetypeOf(id)] += 1;
  return counts;
}

/** Classification values of every entity, in the shape the filter logic expects. */
export function getFilterableEntities(): FilterableEntity[] {
  return Object.keys(entities).map((id) => ({
    id,
    primaryArchetype: primaryArchetypeOf(id),
    secondaryArchetypes: analytical[id]?.secondaryArchetypes ?? [],
    regimeType: institutional[id].politicalRegime.regimeType,
    institutionalStructure: institutional[id].institutionalStructure.value,
    economicSystem: analytical[id]?.economicSystem ?? null,
    productiveStructure: analytical[id]?.productiveStructure ?? [],
  }));
}

/** Entities whose name, alternative names or ISO codes contain the query (case- and accent-insensitive). */
export function searchEntities(query: string, limit = 8): Entity[] {
  const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const q = normalize(query.trim());
  if (!q) return [];
  const scored: { entity: Entity; score: number }[] = [];
  for (const entity of Object.values(entities)) {
    const name = normalize(entity.name);
    const others = [...entity.altNames, entity.iso2 ?? "", entity.iso3 ?? ""].map(normalize);
    let score = -1;
    if (name.startsWith(q)) score = 0;
    else if (name.includes(q)) score = 1;
    else if (others.some((other) => other.startsWith(q))) score = 2;
    else if (others.some((other) => other.includes(q))) score = 3;
    if (score >= 0) scored.push({ entity, score });
  }
  return scored
    .sort((a, b) => a.score - b.score || a.entity.name.localeCompare(b.entity.name))
    .slice(0, limit)
    .map((item) => item.entity);
}
