import { History } from "lucide-react";
import { getIndicatorDefinition, type AnyIndicatorId } from "@/config/indicators";
import { getSource } from "@/config/sources";
import { latestIndicatorYear } from "@/lib/data/atlasData";
import { isOlderData } from "@/lib/format/entity";
import { formatIndicatorValue } from "@/lib/format/indicators";
import type { IndicatorValue } from "@/types/atlas";

type IndicatorListProps = {
  indicators: Partial<Record<AnyIndicatorId, IndicatorValue>>;
  ids: AnyIndicatorId[];
};

/**
 * A list of indicators, each with its value, reference year and source.
 * The year and source are quieter than the value but always visible
 * (MASTER_SPEC §10: "Each indicator must display its reference year and source").
 * Values several years older than the snapshot are marked as older data.
 */
export function IndicatorList({ indicators, ids }: IndicatorListProps) {
  return (
    <dl className="divide-y divide-line" data-testid="indicator-list">
      {ids.map((id) => {
        const definition = getIndicatorDefinition(id);
        const item = indicators[id];
        if (!item) return null;
        const available = item.status === "available";
        const source = getSource(item.source);
        const older = available && isOlderData(item.year, latestIndicatorYear);
        return (
          <div key={id} className="flex items-baseline justify-between gap-4 py-1.5" title={item.note ?? definition.description}>
            <dt className="text-xs text-ink-muted">{definition.label}</dt>
            <dd className="text-right whitespace-nowrap">
              <span className={`tabular text-sm ${available ? "text-ink" : "text-ink-faint italic"}`} data-indicator={id}>
                {formatIndicatorValue(item.value, definition.format)}
              </span>
              {available && (
                <span className="tabular flex items-center justify-end gap-1 text-[10px] text-ink-faint">
                  {older && (
                    <span className="flex items-center gap-0.5 text-ink-muted" data-older="true">
                      <History className="h-2.5 w-2.5" strokeWidth={2} aria-hidden="true" />
                      older data ·
                    </span>
                  )}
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
