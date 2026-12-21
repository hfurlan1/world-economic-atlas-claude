import { INDICATORS, SECTOR_INDICATORS } from "@/config/indicators";
import { getSource } from "@/config/sources";
import { formatIndicatorValue } from "@/lib/format/indicators";
import type { EntityIndicators } from "@/types/atlas";

/**
 * Agriculture, industry and services shares of GDP as three thin bars on a
 * common 0–100 % scale, with the value written next to each bar.
 */
export function SectorBars({ indicators }: { indicators: EntityIndicators }) {
  const first = indicators[SECTOR_INDICATORS[0]];
  if (first.status !== "available") {
    return <p className="text-sm text-ink-faint italic">Sector data unavailable</p>;
  }
  return (
    <div data-testid="sector-bars">
      <ul className="space-y-2">
        {SECTOR_INDICATORS.map((id) => {
          const value = indicators[id].value ?? 0;
          return (
            <li key={id}>
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-ink-muted">{INDICATORS[id].shortLabel}</span>
                <span className="tabular text-ink">{formatIndicatorValue(indicators[id].value, INDICATORS[id].format)}</span>
              </div>
              <div className="mt-1 h-1 rounded-full bg-surface-raised" aria-hidden="true">
                <div className="h-1 rounded-full bg-ink-muted" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[10px] leading-snug text-ink-faint">
        Value added, % of GDP · {first.year} · {getSource(first.source)?.shortName}. Shares do not sum to 100 %: net taxes
        on products are excluded.
      </p>
    </div>
  );
}
