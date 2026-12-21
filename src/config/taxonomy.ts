/**
 * Economic archetype taxonomy — the single source of truth for the eleven
 * archetypes (MASTER_SPEC §5, eleventh category approved by the owner in
 * Phase 2). Map colors, legend, filters and dashboards all read from here.
 *
 * Archetypes are analytical categories created by the project, not official
 * international classifications. See docs/TAXONOMY.md for the methodology.
 *
 * Colors: eleven muted hues stepped for the dark map (OKLCH lightness
 * 0.50–0.69, chroma ≥ 0.10). Eleven categories cannot all be told apart by
 * every reader, so color is never the only cue: the legend, tooltip and
 * dashboard always name the archetype (see docs/DESIGN_GUIDELINES.md).
 */

export const ARCHETYPE_IDS = [
  "state-capitalism",
  "state-socialism",
  "centralized-authoritarian",
  "tourism-dependent",
  "resource-rentier",
  "financial-trade-hub",
  "advanced-industrial",
  "commodity-agro-export",
  "emerging-industrializing",
  "advanced-services",
  "aid-remittance-dependent",
] as const;

export type ArchetypeId = (typeof ARCHETYPE_IDS)[number];

/** Used when the evidence is not sufficient to choose an archetype. */
export const UNCLASSIFIED = "unclassified" as const;
export type PrimaryArchetype = ArchetypeId | typeof UNCLASSIFIED;

export type Archetype = {
  id: ArchetypeId;
  /** Two-digit category number, as in MASTER_SPEC §5. */
  code: string;
  name: string;
  description: string;
  /** Map fill color (hex). */
  color: string;
  /** Entity IDs of typical examples. */
  examples: string[];
  /** What must be true for this to be an entity's primary archetype. */
  criteria: string[];
};

export const ARCHETYPES: Record<ArchetypeId, Archetype> = {
  "state-capitalism": {
    id: "state-capitalism",
    code: "01",
    name: "State Capitalism",
    description:
      "Market economies in which the state plays a strategic role in investment, credit, major enterprises and key sectors.",
    color: "#c7664c",
    examples: ["CHN"],
    criteria: [
      "State-owned or state-directed enterprises dominate strategic sectors (finance, energy, infrastructure).",
      "The state steers investment and credit allocation through planning or state banks.",
      "Markets and private firms operate widely, but within state-set priorities.",
    ],
  },
  "state-socialism": {
    id: "state-socialism",
    code: "02",
    name: "State Socialism",
    description:
      "Economies characterized by predominant state ownership, central planning and restricted or controlled market mechanisms.",
    color: "#9b4b63",
    examples: ["CUB", "LAO"],
    criteria: [
      "Predominant state ownership of the means of production, constitutionally anchored.",
      "Central planning remains a principal allocation mechanism.",
      "Private enterprise and market prices exist only within controlled limits.",
    ],
  },
  "centralized-authoritarian": {
    id: "centralized-authoritarian",
    code: "03",
    name: "Centralized Authoritarian Economy",
    description:
      "Highly centralized systems with concentrated political and economic control and very limited integration into international markets.",
    color: "#87458b",
    examples: ["PRK"],
    criteria: [
      "Political and economic control concentrated in a single leadership.",
      "Very limited trade, investment and financial links with world markets.",
      "Little or no reliable public economic statistics.",
    ],
  },
  "tourism-dependent": {
    id: "tourism-dependent",
    code: "04",
    name: "Tourism-Dependent Economy",
    description:
      "Small island, archipelagic or other small economies with substantial dependence on international tourism, hospitality and related services.",
    color: "#3caeb3",
    examples: ["MDV", "SYC", "FJI", "BHS"],
    criteria: [
      "Small economy: island, archipelago, microstate or small territory (v1.2; previously islands only).",
      "International tourism is the leading source of foreign exchange, output or employment.",
      "Limited diversification beyond tourism and related services.",
    ],
  },
  "resource-rentier": {
    id: "resource-rentier",
    code: "05",
    name: "Resource-Rentier Economy",
    description:
      "Economies where oil, gas, minerals or other natural resources generate a large share of export revenue and government income.",
    color: "#cf8b33",
    examples: ["SAU", "QAT", "KWT"],
    criteria: [
      "Natural-resource rents provide a dominant share of exports and fiscal revenue.",
      "Resource revenue is largely captured and distributed by the state.",
      "The non-resource economy depends on public spending financed by resource rents.",
    ],
  },
  "financial-trade-hub": {
    id: "financial-trade-hub",
    code: "06",
    name: "Global Financial and Trade Hub",
    description:
      "Economies strongly integrated into international trade, financial services, logistics and capital flows.",
    color: "#a588e1",
    examples: ["SGP", "LUX", "HKG"],
    criteria: [
      "Very high trade and/or cross-border financial flows relative to the size of the economy.",
      "Finance, logistics or corporate services are a defining specialization.",
      "Acts as an intermediary for flows between other economies.",
    ],
  },
  "advanced-industrial": {
    id: "advanced-industrial",
    code: "07",
    name: "Advanced Industrial Economy",
    description:
      "Developed economies with sophisticated manufacturing, technology, high productivity and complex industrial supply chains.",
    color: "#4966a8",
    examples: ["DEU", "JPN", "KOR"],
    criteria: [
      "High-income economy with an unusually large and sophisticated manufacturing sector.",
      "Exports dominated by complex manufactured goods (machinery, vehicles, electronics).",
      "Strong industrial R&D and technology base.",
    ],
  },
  "commodity-agro-export": {
    id: "commodity-agro-export",
    code: "08",
    name: "Commodity and Agro-Export Economy",
    description:
      "Economies whose international position is strongly shaped by agricultural, mineral and energy commodity exports.",
    color: "#938518",
    examples: ["BRA", "PRY", "CHL", "AUS"],
    criteria: [
      "Primary commodities make up a large share of merchandise exports.",
      "The domestic economy is broader than the commodity sector (unlike a rentier economy).",
      "Terms of trade and commodity cycles strongly affect growth.",
    ],
  },
  "emerging-industrializing": {
    id: "emerging-industrializing",
    code: "09",
    name: "Emerging Industrializing Economy",
    description:
      "Economies undergoing structural transformation: industrial expansion, urbanization, productivity growth and integration into global supply chains.",
    color: "#7cab5c",
    examples: ["IND", "IDN", "VNM", "BGD"],
    criteria: [
      "Middle- or lower-middle-income economy in rapid structural change.",
      "Rising share of manufacturing or modern services in output and exports.",
      "Growing participation in global value chains.",
    ],
  },
  "advanced-services": {
    id: "advanced-services",
    code: "10",
    name: "Advanced Service Economy",
    description:
      "Advanced economies built on sophisticated services, knowledge-intensive activities, technology and high value added.",
    color: "#148fbe",
    examples: ["CHE", "DNK", "NLD"],
    criteria: [
      "High-income economy where services dominate output and employment.",
      "Knowledge-intensive services (finance, technology, design, research) are a defining strength.",
      "Not primarily defined by manufacturing exports or resource rents.",
    ],
  },
  "aid-remittance-dependent": {
    id: "aid-remittance-dependent",
    code: "11",
    name: "Aid- and Remittance-Dependent Economy",
    description:
      "Economies where foreign aid, workers' remittances, humanitarian flows or budget transfers are a major source of external finance, often with a narrow productive base and sometimes amid conflict or fragility.",
    color: "#179a74",
    examples: ["NPL", "TJK", "YEM", "SOM"],
    criteria: [
      "Official aid, workers' remittances, humanitarian assistance or budget transfers from another state are a major source of external finance.",
      "Narrow productive base and limited export capacity.",
      "Often, but not necessarily, affected by conflict, institutional fragility or extreme vulnerability to shocks.",
    ],
  },
};

/** Archetypes in their canonical (legend) order. */
export const ARCHETYPE_LIST: Archetype[] = ARCHETYPE_IDS.map((id) => ARCHETYPES[id]);

export const UNCLASSIFIED_INFO = {
  id: UNCLASSIFIED,
  name: "Unclassified",
  description: "No archetype is assigned: the entity has no resident economy, or the available evidence is not sufficient to choose one.",
} as const;

export function isArchetypeId(value: string): value is ArchetypeId {
  return (ARCHETYPE_IDS as readonly string[]).includes(value);
}
