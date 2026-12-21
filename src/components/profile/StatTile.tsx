import { getIndicatorDefinition, type AnyIndicatorId } from "@/config/indicators";
import { getSource } from "@/config/sources";
import { formatIndicatorValue } from "@/lib/format/indicators";
import type { IndicatorValue } from "@/types/atlas";

type StatTileProps = { id: AnyIndicatorId; item: IndicatorValue; detail?: string | null };

/** One headline indicator: the value large, its label, year and source quiet below. */
export function StatTile({ id, item, detail }: StatTileProps) {
  const definition = getIndicatorDefinition(id);
  const available = item.status === "available";
  return (
    <div className="min-w-0" title={definition.description} data-stat={id}>
      <p className="text-[11px] text-ink-muted">{definition.label}</p>
      <p className={`tabular mt-1 font-serif text-2xl leading-tight ${available ? "text-ink" : "text-base text-ink-faint italic"}`}>
        {formatIndicatorValue(item.value, definition.format)}
      </p>
      <p className="tabular mt-1 text-[10px] text-ink-faint">
        {available ? `${detail ? `${detail} · ` : ""}${item.year} · ${getSource(item.source)?.shortName ?? item.source}` : "No recent value"}
      </p>
    </div>
  );
}
