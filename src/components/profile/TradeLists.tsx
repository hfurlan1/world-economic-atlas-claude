import { getSource } from "@/config/sources";
import type { TradeList, TradePartner, TradeProfile } from "@/types/atlas";
import { SourceLine, SubHeading } from "./ProfileSection";

/** "2023" or "undated" — the Factbook does not date every list. */
const yearText = (year: number | null) => (year === null ? "year not stated by source" : String(year));

function Unavailable() {
  return <p className="text-sm text-ink-faint italic">Not reported by the source</p>;
}

function CommodityList({ title, list, source }: { title: string; list: TradeList<string>; source: string }) {
  return (
    <div>
      <SubHeading>{title}</SubHeading>
      {list.status === "available" ? (
        <>
          <ol className="space-y-1.5">
            {list.items.map((item, index) => (
              <li key={item} className="flex gap-3 text-sm text-ink">
                <span className="tabular w-4 shrink-0 text-right text-xs text-ink-faint">{index + 1}</span>
                <span className="first-letter:uppercase">{item}</span>
              </li>
            ))}
          </ol>
          <SourceLine>
            By value · {yearText(list.year)} · {source}
          </SourceLine>
        </>
      ) : (
        <Unavailable />
      )}
    </div>
  );
}

function PartnerList({ title, list, source }: { title: string; list: TradeList<TradePartner>; source: string }) {
  return (
    <div>
      <SubHeading>{title}</SubHeading>
      {list.status === "available" ? (
        <>
          <ul className="space-y-2">
            {list.items.map((partner) => (
              <li key={partner.name}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-ink">{partner.name}</span>
                  <span className="tabular text-xs text-ink-muted">{partner.share === null ? "share not stated" : `${partner.share}%`}</span>
                </div>
                {partner.share !== null && (
                  <div className="mt-1 h-1 rounded-full bg-surface-raised" aria-hidden="true">
                    <div className="h-1 rounded-full bg-data" style={{ width: `${Math.min(100, partner.share)}%` }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <SourceLine>
            Share of total · {yearText(list.year)} · {source}
          </SourceLine>
        </>
      ) : (
        <Unavailable />
      )}
    </div>
  );
}

/** Main export and import goods and partners, as listed by the CIA World Factbook. */
export function TradeLists({ trade }: { trade: TradeProfile }) {
  const source = getSource(trade.source)?.shortName ?? trade.source;
  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-2" data-testid="trade-lists">
      <CommodityList title="Main exports" list={trade.exportCommodities} source={source} />
      <CommodityList title="Main imports" list={trade.importCommodities} source={source} />
      <PartnerList title="Export partners" list={trade.exportPartners} source={source} />
      <PartnerList title="Import partners" list={trade.importPartners} source={source} />
    </div>
  );
}
