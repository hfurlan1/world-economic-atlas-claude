import type { AnyIndicatorId } from "./indicators";

/**
 * Rules behind the "Structural strengths and vulnerabilities" section of the
 * full country profile (MASTER_SPEC §10, expanded profile).
 *
 * Each note is generated only from sourced indicator values, so every note on
 * screen carries the value, year and source that triggered it. The rules are
 * deliberately simple, fixed thresholds: they flag notable features of an
 * economy, they do not grade it. Thresholds anchored to an official scale
 * (the UNDP HDI tiers) say so; the others are project conventions listed on
 * the methodology page and in docs/TAXONOMY.md.
 */

export type StructuralNoteKind = "strength" | "vulnerability";

export type StructuralNoteRule = {
  id: string;
  kind: StructuralNoteKind;
  /** Indicator(s) the rule reads. Several indicators are summed; all must be available for the same year. */
  indicators: AnyIndicatorId[];
  /**
   * "at-least": value ≥ threshold. "below": value < threshold.
   * "each-below": every listed indicator is individually below the threshold (no sum).
   */
  comparison: "at-least" | "below" | "each-below";
  threshold: number;
  /** Extra conditions that must also hold (each indicator compared on its own, any year). */
  requires?: { indicator: AnyIndicatorId; comparison: "at-least" | "below"; threshold: number; reason: string }[];
  title: string;
  /** Why the feature matters, in one sentence. */
  explanation: string;
  /** Where the threshold comes from, when it is not a project convention. */
  thresholdSource?: string;
};

export const STRUCTURAL_NOTE_RULES: StructuralNoteRule[] = [
  // Strengths
  {
    id: "very-high-human-development",
    kind: "strength",
    indicators: ["hdi"],
    comparison: "at-least",
    threshold: 0.8,
    title: "Very high human development",
    explanation: "Long lives, high schooling and high incomes support a skilled workforce and stable demand.",
    thresholdSource: "UNDP “very high” tier",
  },
  {
    id: "long-life-expectancy",
    kind: "strength",
    indicators: ["lifeExpectancy"],
    comparison: "at-least",
    threshold: 80,
    title: "Long life expectancy",
    explanation: "A sign of strong health systems and living standards.",
  },
  {
    id: "manufacturing-export-base",
    kind: "strength",
    indicators: ["manufacturedExports"],
    comparison: "at-least",
    threshold: 70,
    requires: [
      {
        indicator: "manufacturingShare",
        comparison: "at-least",
        threshold: 10,
        // SITC 6 counts cut diamonds and precious stones as manufactures.
        reason: "Manufacturing is also at least 10 % of GDP, so cut diamonds or re-exports alone do not qualify.",
      },
    ],
    title: "Manufacturing export base",
    explanation: "Manufactures are less exposed to commodity price swings and usually carry more value added.",
  },
  {
    id: "high-technology-exports",
    kind: "strength",
    indicators: ["highTechExports"],
    comparison: "at-least",
    threshold: 25,
    title: "High-technology exports",
    explanation: "A large share of research-intensive products points to advanced industrial capabilities.",
  },
  {
    id: "diversified-merchandise-exports",
    kind: "strength",
    indicators: ["manufacturedExports", "foodExports", "fuelExports", "oresMetalsExports", "agriRawExports"],
    comparison: "each-below",
    threshold: 40,
    title: "Diversified merchandise exports",
    explanation: "No single product group dominates export earnings, which spreads the risk of price shocks.",
  },
  // Vulnerabilities
  {
    id: "fuel-export-concentration",
    kind: "vulnerability",
    indicators: ["fuelExports"],
    comparison: "at-least",
    threshold: 50,
    title: "Export earnings concentrated in fuels",
    explanation: "Public revenue and the balance of payments follow oil and gas price cycles.",
  },
  {
    id: "ores-metals-export-concentration",
    kind: "vulnerability",
    indicators: ["oresMetalsExports"],
    comparison: "at-least",
    threshold: 50,
    title: "Export earnings concentrated in ores and metals",
    explanation: "Earnings follow global mineral prices and demand from a few industrial buyers.",
  },
  {
    id: "agricultural-export-concentration",
    kind: "vulnerability",
    indicators: ["foodExports", "agriRawExports"],
    comparison: "at-least",
    threshold: 60,
    title: "Export earnings concentrated in agricultural goods",
    explanation: "Earnings depend on harvests, weather and agricultural commodity prices.",
  },
  {
    id: "resource-rent-dependence",
    kind: "vulnerability",
    indicators: ["resourceRents"],
    comparison: "at-least",
    threshold: 20,
    title: "High dependence on natural resource rents",
    explanation: "A large part of income comes from extraction rather than production, which can crowd out other sectors.",
  },
  {
    id: "tourism-dependence",
    kind: "vulnerability",
    indicators: ["tourismReceipts"],
    comparison: "at-least",
    threshold: 40,
    title: "High dependence on international tourism",
    explanation: "Exposed to travel shocks such as pandemics, natural disasters and recessions in visitor markets.",
  },
  {
    id: "remittance-dependence",
    kind: "vulnerability",
    indicators: ["remittances"],
    comparison: "at-least",
    threshold: 10,
    title: "High dependence on remittances",
    explanation: "Household income depends on labour markets and migration policy abroad.",
  },
  {
    id: "aid-dependence",
    kind: "vulnerability",
    indicators: ["aidReceived"],
    comparison: "at-least",
    threshold: 10,
    title: "High dependence on development aid",
    explanation: "Public spending depends on donor budgets and priorities.",
  },
  {
    id: "high-inflation",
    kind: "vulnerability",
    indicators: ["inflation"],
    comparison: "at-least",
    threshold: 15,
    title: "High inflation",
    explanation: "Rapidly rising prices erode real incomes and savings and discourage investment.",
  },
  {
    id: "high-unemployment",
    kind: "vulnerability",
    indicators: ["unemployment"],
    comparison: "at-least",
    threshold: 15,
    title: "High unemployment",
    explanation: "A large share of the labour force cannot find work.",
  },
  {
    id: "low-human-development",
    kind: "vulnerability",
    indicators: ["hdi"],
    comparison: "below",
    threshold: 0.55,
    title: "Low human development",
    explanation: "Gaps in health, education and income limit productivity and resilience.",
    thresholdSource: "UNDP “low” tier",
  },
  {
    id: "short-life-expectancy",
    kind: "vulnerability",
    indicators: ["lifeExpectancy"],
    comparison: "below",
    threshold: 60,
    title: "Short life expectancy",
    explanation: "A sign of weak health systems, high child mortality or conflict.",
  },
];
