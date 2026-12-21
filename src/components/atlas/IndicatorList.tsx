import { INDICATORS, type IndicatorId } from "@/config/indicators";
import { getSource } from "@/config/sources";
import { formatIndicatorValue } from "@/lib/format/indicators";
import type { EntityIndicators } from "@/types/atlas";

type IndicatorListProps = {
  indicators: EntityIndicators;
  ids: IndicatorId[];
};

/**
 * A list of indicators, each with its value, reference year and source.
 * The year and source are quieter than the value but always visible
 * (MASTER_SPEC §10: "Each indicator must display its reference year and source").
 */
export function IndicatorList({ indicators, ids }: IndicatorListProps) {
  return (
    <dl className="divide-y divide-line" data-testid="indicator-list">
      {ids.map((id) => {
        const definition = INDICATORS[id];
        const item = indicators[id];
        const available = item.status === "available";
        const source = getSource(item.source);
        return (
          <div key={id} className="flex items-baseline justify-between gap-4 py-1.5" title={item.note ?? definition.description}>
            <dt className="text-xs text-ink-muted">{definition.label}</dt>
            <dd className="text-right whitespace-nowrap">
              <span className={`tabular text-sm ${available ? "text-ink" : "text-ink-faint italic"}`} data-indicator={id}>
                {formatIndicatorValue(item.value, definition.format)}
              </span>
              {available && (
                <span className="tabular block text-[10px] text-ink-faint">
                  {item.year} · {source?.shortName ?? item.source}
                </span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
