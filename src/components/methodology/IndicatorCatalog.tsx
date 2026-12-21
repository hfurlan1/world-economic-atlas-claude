import { INDICATOR_IDS, PROFILE_INDICATOR_IDS, getIndicatorDefinition, type AnyIndicatorId } from "@/config/indicators";
import { imfFallbackCodes, worldBankCodes } from "@/lib/data/atlasData";

/** Where each indicator comes from: the series code, or UNDP for the HDI. */
function sourceOf(id: AnyIndicatorId): string {
  const parts: string[] = [];
  if (worldBankCodes[id]) parts.push(`World Bank ${worldBankCodes[id]}`);
  if (id === "hdi") parts.push("UNDP HDR");
  if (imfFallbackCodes[id]) parts.push(`IMF ${imfFallbackCodes[id]} (fallback)`);
  return parts.join(" · ");
}

function Rows({ ids }: { ids: readonly AnyIndicatorId[] }) {
  return ids.map((id) => {
    const definition = getIndicatorDefinition(id);
    return (
      <tr key={id} className="align-top" data-indicator-row={id}>
        <th scope="row" className="py-2 pr-4 text-left font-normal">
          <span className="text-sm text-ink">{definition.label}</span>
          <span className="block text-xs leading-relaxed text-ink-muted">{definition.description}</span>
        </th>
        <td className="py-2 pr-4 text-xs whitespace-nowrap text-ink-muted">{definition.unit}</td>
        <td className="tabular py-2 text-xs text-ink-faint">{sourceOf(id)}</td>
      </tr>
    );
  });
}

/** Every quantitative indicator with its definition, unit and source series. */
export function IndicatorCatalog() {
  return (
    <div className="overflow-x-auto" data-testid="indicator-catalog">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-line text-left text-[10px] tracking-widest text-ink-faint uppercase">
            <th scope="col" className="py-2 pr-4 font-normal">Indicator</th>
            <th scope="col" className="py-2 pr-4 font-normal">Unit</th>
            <th scope="col" className="py-2 font-normal">Source series</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          <tr>
            <td colSpan={3} className="pt-4 pb-1 text-[10px] tracking-widest text-ink-faint uppercase">
              Map and side panel
            </td>
          </tr>
          <Rows ids={INDICATOR_IDS} />
          <tr>
            <td colSpan={3} className="pt-6 pb-1 text-[10px] tracking-widest text-ink-faint uppercase">
              Full profile
            </td>
          </tr>
          <Rows ids={PROFILE_INDICATOR_IDS} />
        </tbody>
      </table>
    </div>
  );
}
