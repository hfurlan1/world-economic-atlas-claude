import type { AnyIndicatorId } from "@/config/indicators";
import { hdiTier } from "@/lib/format/indicators";
import type { FullIndicators } from "@/types/atlas";
import { StatTile } from "./StatTile";

/** A responsive grid of headline indicators, each with its year and source. */
export function IndicatorGrid({ indicators, ids }: { indicators: FullIndicators; ids: AnyIndicatorId[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
      {ids.map((id) => (
        <StatTile key={id} id={id} item={indicators[id]} detail={id === "hdi" ? hdiTier(indicators.hdi.value) : null} />
      ))}
    </div>
  );
}
