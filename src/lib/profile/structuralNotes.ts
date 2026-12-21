import type { AnyIndicatorId } from "@/config/indicators";
import type { StructuralNoteRule } from "@/config/structuralNotes";
import type { IndicatorValue } from "@/types/atlas";

/**
 * Evaluates the structural-note rules (src/config/structuralNotes.ts) for one
 * entity. Pure function, free of React and of the data files, so it can be
 * unit-tested (structuralNotes.test.ts).
 */

export type StructuralNote = {
  rule: StructuralNoteRule;
  /** The value compared with the threshold: the indicator, the sum of several, or the largest of an "each-below" group. */
  value: number;
  /** The indicator that supplied `value` for "each-below" rules (the largest share); otherwise the rule's first indicator. */
  indicator: AnyIndicatorId;
  year: number;
  sources: string[];
};

export type IndicatorLookup = (id: AnyIndicatorId) => IndicatorValue | undefined;

export function evaluateStructuralNotes(rules: StructuralNoteRule[], lookup: IndicatorLookup): StructuralNote[] {
  const notes: StructuralNote[] = [];
  for (const rule of rules) {
    const values = rule.indicators.map(lookup);
    // A rule fires only when every value it reads is available, for one common year.
    if (values.some((v) => !v || v.status !== "available" || v.value === null || v.year === null)) continue;
    const available = values as (IndicatorValue & { value: number; year: number })[];
    const years = new Set(available.map((v) => v.year));
    if (years.size !== 1) continue;

    let value: number;
    let indicator = rule.indicators[0];
    let fires: boolean;
    if (rule.comparison === "each-below") {
      const largest = available.reduce((best, v, i) => (v.value > available[best].value ? i : best), 0);
      value = available[largest].value;
      indicator = rule.indicators[largest];
      fires = value < rule.threshold;
    } else {
      value = available.reduce((sum, v) => sum + v.value, 0);
      fires = rule.comparison === "at-least" ? value >= rule.threshold : value < rule.threshold;
    }
    if (!fires) continue;
    const requirementsMet = (rule.requires ?? []).every(({ indicator: id, comparison, threshold }) => {
      const v = lookup(id);
      if (!v || v.status !== "available" || v.value === null) return false;
      return comparison === "at-least" ? v.value >= threshold : v.value < threshold;
    });
    if (!requirementsMet) continue;

    const sources = [...new Set(available.map((v) => v.source).filter((s): s is string => s !== null))];
    notes.push({ rule, value, indicator, year: available[0].year, sources });
  }
  return notes;
}
