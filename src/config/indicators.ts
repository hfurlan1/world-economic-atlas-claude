/**
 * Quantitative indicators shown by the atlas (MASTER_SPEC §10–11).
 * Values live in src/data/indicators/indicators.json, built by
 * `npm run data:indicators` (scripts/data/build_indicators.py).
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

export type IndicatorId = (typeof INDICATOR_IDS)[number];

/** How a value is written on screen (see src/lib/format/indicators.ts). */
export type IndicatorFormat = "count" | "usd-large" | "usd" | "index" | "percent-change" | "percent-share";

export type IndicatorDefinition = {
  id: IndicatorId;
  label: string;
  shortLabel: string;
  unit: string;
  format: IndicatorFormat;
  description: string;
};

export const INDICATORS: Record<IndicatorId, IndicatorDefinition> = {
  population: {
    id: "population",
    label: "Population",
    shortLabel: "Population",
    unit: "people",
    format: "count",
    description: "Total population, all residents regardless of legal status or citizenship (mid-year estimate).",
  },
  gdp: {
    id: "gdp",
    label: "Nominal GDP",
    shortLabel: "GDP",
    unit: "current US$",
    format: "usd-large",
    description: "Gross domestic product at purchaser's prices, converted to US dollars at official exchange rates.",
  },
  gdpPerCapita: {
    id: "gdpPerCapita",
    label: "GDP per capita",
    shortLabel: "GDP per capita",
    unit: "current US$",
    format: "usd",
    description: "Nominal GDP divided by mid-year population.",
  },
  hdi: {
    id: "hdi",
    label: "Human Development Index",
    shortLabel: "HDI",
    unit: "index (0–1)",
    format: "index",
    description: "UNDP composite of life expectancy, education and income. 0.800+ very high, 0.700–0.799 high, 0.550–0.699 medium, below 0.550 low.",
  },
  gdpGrowth: {
    id: "gdpGrowth",
    label: "GDP growth",
    shortLabel: "GDP growth",
    unit: "% per year",
    format: "percent-change",
    description: "Annual growth of real GDP (constant prices).",
  },
  agricultureShare: {
    id: "agricultureShare",
    label: "Agriculture share of GDP",
    shortLabel: "Agriculture",
    unit: "% of GDP",
    format: "percent-share",
    description: "Value added by agriculture, forestry and fishing.",
  },
  industryShare: {
    id: "industryShare",
    label: "Industry share of GDP",
    shortLabel: "Industry",
    unit: "% of GDP",
    format: "percent-share",
    description: "Value added by mining, manufacturing, construction, electricity, water and gas.",
  },
  servicesShare: {
    id: "servicesShare",
    label: "Services share of GDP",
    shortLabel: "Services",
    unit: "% of GDP",
    format: "percent-share",
    description: "Value added by all service activities.",
  },
};

/** Main indicators of the country header (MASTER_SPEC §10). */
export const MAIN_INDICATORS: IndicatorId[] = ["population", "gdp", "gdpPerCapita", "hdi", "gdpGrowth"];

/** Sector shares are reported for one common year; they do not sum to 100 % (net taxes on products are excluded). */
export const SECTOR_INDICATORS: IndicatorId[] = ["agricultureShare", "industryShare", "servicesShare"];
