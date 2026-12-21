/**
 * Core data types of the World Economic Atlas.
 *
 * These types are the contract between the data files in src/data/ and the
 * interface. docs/DATA_SCHEMA.md documents them field by field — keep both in
 * sync. The allowed values of each classification dimension are defined in
 * src/config/taxonomy.ts and src/config/dimensions.ts.
 */
import type { ArchetypeId, PrimaryArchetype } from "@/config/taxonomy";
import type { IndicatorId, ProfileIndicatorId } from "@/config/indicators";
import type {
  EconomicSystemId,
  InstitutionalStructureId,
  ProductiveStructureId,
  RegimeFormId,
  RegimeTypeId,
} from "@/config/dimensions";

/** Stable internal identifier (Natural Earth ADM0_A3), e.g. "BRA", "HKG", "KOS". */
export type EntityId = string;

/** ISO date, e.g. "2026-12-21". */
export type IsoDate = string;

export type SovereigntyStatus =
  | "sovereign"
  | "limited-recognition"
  | "special-administrative-region"
  | "dependent-territory"
  | "other-non-sovereign";

export type Continent = "Africa" | "Antarctica" | "Asia" | "Europe" | "North America" | "Oceania" | "South America";

/** A country or territory: geographic and legal identity, no classification. */
export type Entity = {
  id: EntityId;
  iso2: string | null;
  iso3: string | null;
  /** Display name used across the interface. */
  name: string;
  officialName: string | null;
  altNames: string[];
  /** Lowercase ISO 3166-1 alpha-2 code used to look up the flag; null when there is no ISO code. */
  flagCode: string | null;
  sovereignty: SovereigntyStatus;
  /** Sovereign state the entity belongs to under international law, when applicable. */
  parentId: EntityId | null;
  sovereigntyNote: string | null;
  continent: Continent;
  /** UN M49 subregion (the intermediate region where M49 defines one). */
  subregion: string;
  capital: string | null;
  capitalNote: string | null;
};

/** Identifies a source in src/config/sources.ts. */
export type SourceId = string;

/** Classifications taken from an external institution (V-Dem, CIA World Factbook). */
export type PoliticalRegime = {
  regimeType: RegimeTypeId;
  /** Tags describing who holds power; may be empty. */
  regimeForms: RegimeFormId[];
  /** Year of the observation the classification is based on. */
  year: number | null;
  source: SourceId | null;
  note: string | null;
};

export type InstitutionalStructure = {
  value: InstitutionalStructureId;
  source: SourceId | null;
  /** The source's own wording, kept for auditing the mapping. */
  sourceText: string | null;
  note: string | null;
};

export type InstitutionalClassification = {
  politicalRegime: PoliticalRegime;
  institutionalStructure: InstitutionalStructure;
};

/** How far an analytical classification has been checked. */
export type ReviewStatus = "provisional" | "reviewed";

/** The project's own analytical classifications (MASTER_SPEC §5–6). */
export type AnalyticalClassification = {
  /** Determines the map color; "unclassified" when evidence is insufficient. */
  primaryArchetype: PrimaryArchetype;
  /** Zero, one or two additional archetypes. */
  secondaryArchetypes: ArchetypeId[];
  /** Null, with an empty productive structure, only when the entity is "unclassified". */
  economicSystem: EconomicSystemId | null;
  productiveStructure: ProductiveStructureId[];
  /** Short explanation of the classification — for "unclassified", the reason. */
  rationale: string;
  /** Sources supporting the classification (ids from src/config/sources.ts). */
  sources: SourceId[];
  status: ReviewStatus;
  reviewDate: IsoDate;
};

/** "unavailable" values have value, year and source set to null. */
export type DataStatus = "available" | "unavailable";

/** One quantitative indicator for one entity (MASTER_SPEC §11). */
export type IndicatorValue = {
  value: number | null;
  /** Reference year of this value; each indicator keeps its own year. */
  year: number | null;
  source: SourceId | null;
  status: DataStatus;
  note: string | null;
};

export type EntityIndicators = Record<IndicatorId, IndicatorValue>;

/** Everything the interface needs to know about one entity. */
export type EntityProfile = {
  entity: Entity;
  institutional: InstitutionalClassification;
  /** Null when the entity has not been classified yet. */
  analytical: AnalyticalClassification | null;
  indicators: EntityIndicators;
};

/** Core plus profile indicators of one entity (profile pages only). */
export type FullIndicators = EntityIndicators & Record<ProfileIndicatorId, IndicatorValue>;

/** One trading partner and its share of the entity's exports or imports (null when the source gives no share). */
export type TradePartner = { name: string; share: number | null };

/** A list from the CIA World Factbook. `year` is null when the source does not date it. */
export type TradeList<Item> = { items: Item[]; year: number | null; status: DataStatus };

/** Main traded goods and partners (MASTER_SPEC §10, economic overview). */
export type TradeProfile = {
  exportCommodities: TradeList<string>;
  exportPartners: TradeList<TradePartner>;
  importCommodities: TradeList<string>;
  importPartners: TradeList<TradePartner>;
  source: SourceId;
};
