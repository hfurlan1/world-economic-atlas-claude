import "server-only";
import profileIndicatorsJson from "@/data/indicators/profile-indicators.json";
import tradeJson from "@/data/trade/trade.json";
import type { EntityId, FullIndicators, IndicatorValue, TradeProfile } from "@/types/atlas";
import type { ProfileIndicatorId } from "@/config/indicators";
import { getIndicators } from "./atlasData";

/**
 * Server-only data for the full country profile (TD-020).
 *
 * The profile indicators and trade lists are larger than everything the map
 * needs, so they are read only by Server Components: the `server-only` import
 * makes the build fail if a Client Component ever imports this module, which
 * keeps these files out of the browser's JavaScript.
 */

type ProfileIndicatorsFile = { entities: Record<EntityId, Record<ProfileIndicatorId, IndicatorValue>> };
type TradeFile = { meta: { source: string; version: string }; entities: Record<EntityId, TradeProfile> };

const profileIndicators = (profileIndicatorsJson as unknown as ProfileIndicatorsFile).entities;
const tradeFile = tradeJson as unknown as TradeFile;

/** Version (commit) of the Factbook snapshot used for trade lists. */
export const tradeSourceVersion = tradeFile.meta.version;

/** Core and profile indicators of one entity, or undefined for an unknown id. */
export function getFullIndicators(id: EntityId): FullIndicators | undefined {
  const core = getIndicators(id);
  const profile = profileIndicators[id];
  return core && profile ? { ...core, ...profile } : undefined;
}

export function getTradeProfile(id: EntityId): TradeProfile | undefined {
  return tradeFile.entities[id];
}
