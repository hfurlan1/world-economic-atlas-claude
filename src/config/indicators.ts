/**
 * Quantitative indicators shown by the atlas (MASTER_SPEC §10–11).
 * Built by `npm run data:indicators` (scripts/data/build_indicators.py) into two files:
 *  - core indicators → src/data/indicators/indicators.json (map, filters and country panel);
 *  - profile indicators → src/data/indicators/profile-indicators.json (full profile pages only,
 *    read on the server so they never reach the map's JavaScript bundle — TD-020).
 */

export const INDICATOR_IDS = [
  "population",
  "gdp",
  "gdpPerCapita",
  "hdi",
  "gdpGrowth",
  "agricultureShare",
  "industryShare",
  "servicesShare",
] as const;

/** Core indicators: present in indicators.json for every entity. */
export type IndicatorId = (typeof INDICATOR_IDS)[number];

export const PROFILE_INDICATOR_IDS = [
  "populationGrowth",
  "urbanShare",
  "lifeExpectancy",
  "inflation",
  "unemployment",
  "manufacturingShare",
  "exportsShare",
  "importsShare",
  "remittances",
  "fdiInflows",
  "aidReceived",
  "resourceRents",
  "tourismReceipts",
  "highTechExports",
  "fuelExports",
  "oresMetalsExports",
  "foodExports",
  "agriRawExports",
  "manufacturedExports",
] as const;

/** Profile indicators: present in profile-indicators.json for every entity. */
export type ProfileIndicatorId = (typeof PROFILE_INDICATOR_IDS)[number];

export type AnyIndicatorId = IndicatorId | ProfileIndicatorId;

/** How a value is written on screen (see src/lib/format/indicators.ts). */
export type IndicatorFormat = "count" | "usd-large" | "usd" | "index" | "percent-change" | "percent-share" | "years";

export type IndicatorDefinition<Id extends AnyIndicatorId = AnyIndicatorId> = {
  id: Id;
  label: string;
  shortLabel: string;
  unit: string;
  format: IndicatorFormat;
  description: string;
  /** Plausible range; `npm run data:check` rejects values outside it. */
  validRange: [number, number];
};

export const INDICATORS: Record<IndicatorId, IndicatorDefinition<IndicatorId>> = {
  population: {
    id: "population",
    label: "Population",
    shortLabel: "Population",
    unit: "people",
    format: "count",
    description: "Total population, all residents regardless of legal status or citizenship (mid-year estimate).",
    validRange: [0, 2e9],
  },
  gdp: {
    id: "gdp",
    label: "Nominal GDP",
    shortLabel: "GDP",
    unit: "current US$",
    format: "usd-large",
    description: "Gross domestic product at purchaser's prices, converted to US dollars at official exchange rates.",
    validRange: [0, 5e13],
  },
  gdpPerCapita: {
    id: "gdpPerCapita",
    label: "GDP per capita",
    shortLabel: "GDP per capita",
    unit: "current US$",
    format: "usd",
    description: "Nominal GDP divided by mid-year population.",
    validRange: [0, 1e6],
  },
  hdi: {
    id: "hdi",
    label: "Human Development Index",
    shortLabel: "HDI",
    unit: "index (0–1)",
    format: "index",
    description: "UNDP composite of life expectancy, education and income. 0.800+ very high, 0.700–0.799 high, 0.550–0.699 medium, below 0.550 low.",
    validRange: [0, 1],
  },
  gdpGrowth: {
    id: "gdpGrowth",
    label: "GDP growth",
    shortLabel: "GDP growth",
    unit: "% per year",
    format: "percent-change",
    description: "Annual growth of real GDP (constant prices).",
    validRange: [-60, 100],
  },
  agricultureShare: {
    id: "agricultureShare",
    label: "Agriculture share of GDP",
    shortLabel: "Agriculture",
    unit: "% of GDP",
    format: "percent-share",
    description: "Value added by agriculture, forestry and fishing.",
    validRange: [0, 100],
  },
  industryShare: {
    id: "industryShare",
    label: "Industry share of GDP",
    shortLabel: "Industry",
    unit: "% of GDP",
    format: "percent-share",
    description: "Value added by mining, manufacturing, construction, electricity, water and gas.",
    validRange: [0, 100],
  },
  servicesShare: {
    id: "servicesShare",
    label: "Services share of GDP",
    shortLabel: "Services",
    unit: "% of GDP",
    format: "percent-share",
    description: "Value added by all service activities.",
    validRange: [0, 100],
  },
};

/** Main indicators of the country header (MASTER_SPEC §10). */
export const MAIN_INDICATORS: IndicatorId[] = ["population", "gdp", "gdpPerCapita", "hdi", "gdpGrowth"];

/** Sector shares are reported for one common year; they do not sum to 100 % (net taxes on products are excluded). */
export const SECTOR_INDICATORS: IndicatorId[] = ["agricultureShare", "industryShare", "servicesShare"];

/** A percentage share between 0 and 100. */
function share(
  id: ProfileIndicatorId,
  label: string,
  shortLabel: string,
  unit: string,
  description: string,
): IndicatorDefinition<ProfileIndicatorId> {
  return { id, label, shortLabel, unit, format: "percent-share", description, validRange: [0, 100] };
}

export const PROFILE_INDICATORS: Record<ProfileIndicatorId, IndicatorDefinition<ProfileIndicatorId>> = {
  populationGrowth: {
    id: "populationGrowth",
    label: "Population growth",
    shortLabel: "Population growth",
    unit: "% per year",
    format: "percent-change",
    description: "Annual change of the mid-year population, including migration.",
    validRange: [-20, 20],
  },
  urbanShare: share("urbanShare", "Urban population", "Urban", "% of population", "Share of the population living in areas defined as urban by national statistical offices."),
  lifeExpectancy: {
    id: "lifeExpectancy",
    label: "Life expectancy at birth",
    shortLabel: "Life expectancy",
    unit: "years",
    format: "years",
    description: "Years a newborn would live if current mortality patterns stayed the same throughout life.",
    validRange: [30, 95],
  },
  inflation: {
    id: "inflation",
    label: "Inflation (consumer prices)",
    shortLabel: "Inflation",
    unit: "% per year",
    format: "percent-change",
    description: "Annual change in the cost of a basket of consumer goods and services.",
    validRange: [-30, 100000],
  },
  unemployment: share("unemployment", "Unemployment", "Unemployment", "% of labour force", "Share of the labour force without work but available for and seeking employment (ILO modelled estimate)."),
  manufacturingShare: share("manufacturingShare", "Manufacturing share of GDP", "Manufacturing", "% of GDP", "Value added by manufacturing, a part of industry."),
  exportsShare: {
    ...share("exportsShare", "Exports of goods and services", "Exports", "% of GDP", "Value of all goods and services sold to the rest of the world. Can exceed 100 % in re-export hubs."),
    validRange: [0, 500],
  },
  importsShare: {
    ...share("importsShare", "Imports of goods and services", "Imports", "% of GDP", "Value of all goods and services bought from the rest of the world. Can exceed 100 % in re-export hubs."),
    validRange: [0, 500],
  },
  remittances: share("remittances", "Personal remittances received", "Remittances", "% of GDP", "Transfers and compensation sent home by residents working abroad."),
  fdiInflows: {
    id: "fdiInflows",
    label: "Foreign direct investment, net inflows",
    shortLabel: "FDI inflows",
    unit: "% of GDP",
    format: "percent-change",
    description: "New foreign investment in lasting business interests, minus disinvestment. Very volatile in financial centres, where it can be negative or far above 100 % of GDP.",
    validRange: [-5000, 5000],
  },
  aidReceived: {
    ...share("aidReceived", "Net official development assistance received", "Aid received", "% of GNI", "Concessional loans and grants from official donors, net of repayments."),
    validRange: [-5, 200],
  },
  resourceRents: share("resourceRents", "Natural resource rents", "Resource rents", "% of GDP", "Oil, gas, coal, mineral and forest revenue above the cost of extracting it."),
  tourismReceipts: share("tourismReceipts", "International tourism receipts", "Tourism receipts", "% of total exports", "Spending by international visitors, as a share of all exports of goods and services. The pandemic years 2020–2021 are not used."),
  highTechExports: share("highTechExports", "High-technology exports", "High-tech", "% of manufactured exports", "Products with high research and development intensity (aerospace, computers, pharmaceuticals, scientific instruments, electrical machinery)."),
  fuelExports: share("fuelExports", "Fuel exports", "Fuels", "% of merchandise exports", "Oil, gas, coal and electricity (SITC section 3)."),
  oresMetalsExports: share("oresMetalsExports", "Ores and metals exports", "Ores and metals", "% of merchandise exports", "Ores, metal scrap and non-ferrous metals (SITC 27, 28, 68)."),
  foodExports: share("foodExports", "Food exports", "Food", "% of merchandise exports", "Food, live animals, beverages, tobacco, oils and oilseeds (SITC 0, 1, 4, 22)."),
  agriRawExports: share("agriRawExports", "Agricultural raw materials exports", "Agricultural raw materials", "% of merchandise exports", "Timber, natural fibres, rubber, hides and other crude materials (SITC 2 except 22, 27, 28)."),
  manufacturedExports: share("manufacturedExports", "Manufactured exports", "Manufactures", "% of merchandise exports", "Chemicals, machinery, transport equipment and other manufactured goods (SITC 5–8 except 68)."),
};

/** Composition of merchandise exports, reported for one common year; the remainder is unclassified goods. */
export const EXPORT_COMPOSITION_INDICATORS: ProfileIndicatorId[] = [
  "manufacturedExports",
  "foodExports",
  "fuelExports",
  "oresMetalsExports",
  "agriRawExports",
];

export function getIndicatorDefinition(id: AnyIndicatorId): IndicatorDefinition {
  return id in INDICATORS ? INDICATORS[id as IndicatorId] : PROFILE_INDICATORS[id as ProfileIndicatorId];
}
