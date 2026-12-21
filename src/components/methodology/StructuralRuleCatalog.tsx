import { getIndicatorDefinition } from "@/config/indicators";
import { STRUCTURAL_NOTE_RULES, type StructuralNoteRule } from "@/config/structuralNotes";
import { formatIndicatorValue } from "@/lib/format/indicators";

/** "Fuels ≥ 50.0%", "Food + Agricultural raw materials ≥ 60.0%", "each group < 40.0%". */
export function describeRule(rule: StructuralNoteRule): string {
  const definition = getIndicatorDefinition(rule.indicators[0]);
  // Thresholds are levels, not changes: no "+" sign.
  const levelFormat = (format: typeof definition.format) => (format === "percent-change" ? "percent-share" : format);
  const threshold = formatIndicatorValue(rule.threshold, levelFormat(definition.format));
  // Percentages need their base ("% of GDP"); years and index values already say what they are.
  const unitOf = (d: typeof definition) => (d.format.startsWith("percent") ? ` (${d.unit})` : "");
  const names = rule.indicators.map((id) => getIndicatorDefinition(id).shortLabel);
  let text: string;
  if (rule.comparison === "each-below") {
    text = `Each of ${names.join(", ")} < ${threshold}${unitOf(definition)}`;
  } else {
    text = `${names.join(" + ")} ${rule.comparison === "at-least" ? "≥" : "<"} ${threshold}${unitOf(definition)}`;
  }
  for (const extra of rule.requires ?? []) {
    const extraDefinition = getIndicatorDefinition(extra.indicator);
    text += `, and ${extraDefinition.shortLabel} ${extra.comparison === "at-least" ? "≥" : "<"} ${formatIndicatorValue(extra.threshold, levelFormat(extraDefinition.format))}${unitOf(extraDefinition)}`;
  }
  return text;
}

/** The fixed thresholds behind the profile's strengths and vulnerabilities. */
export function StructuralRuleCatalog() {
  return (
    <div className="overflow-x-auto" data-testid="structural-rule-catalog">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-line text-left text-[10px] tracking-widest text-ink-faint uppercase">
            <th scope="col" className="py-2 pr-4 font-normal">Note</th>
            <th scope="col" className="py-2 pr-4 font-normal">Type</th>
            <th scope="col" className="py-2 font-normal">Rule</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {STRUCTURAL_NOTE_RULES.map((rule) => (
            <tr key={rule.id} className="align-top">
              <th scope="row" className="py-2 pr-4 text-left text-sm font-normal text-ink">
                {rule.title}
              </th>
              <td className="py-2 pr-4 text-xs text-ink-muted capitalize">{rule.kind}</td>
              <td className="tabular py-2 text-xs text-ink-muted">
                {describeRule(rule)}
                {rule.thresholdSource && <span className="text-ink-faint"> — {rule.thresholdSource}</span>}
                {rule.requires?.map((extra) => (
                  <span key={extra.indicator} className="block text-ink-faint">
                    {extra.reason}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
