import entitiesJson from "@/data/entities/entities.json";
import institutionalJson from "@/data/classifications/institutional.json";
import analyticalJson from "@/data/classifications/analytical.json";
import indicatorsJson from "@/data/indicators/indicators.json";
import { ARCHETYPES, UNCLASSIFIED, type PrimaryArchetype } from "@/config/taxonomy";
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
  meta: { worldBank: { lastUpdated: string }; yearRange: [number, number] };
  entities: Record<EntityId, EntityIndicators>;
};

const entities = (entitiesJson as unknown as EntitiesFile).entities;
const institutional = (institutionalJson as unknown as InstitutionalFile).entities;
const analytical = (analyticalJson as unknown as AnalyticalFile).entities;
const indicatorsFile = indicatorsJson as unknown as IndicatorsFile;
const indicators = indicatorsFile.entities;

/** Date of the World Bank release used for the indicator snapshot (the "data reference date"). */
export const indicatorsUpdatedOn = indicatorsFile.meta.worldBank.lastUpdated;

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
