import type { Entity, SovereigntyStatus } from "@/types/atlas";

export const SOVEREIGNTY_LABELS: Record<SovereigntyStatus, string> = {
  sovereign: "Sovereign state",
  "limited-recognition": "State with limited recognition",
  "special-administrative-region": "Special administrative region",
  "dependent-territory": "Dependent territory",
  "other-non-sovereign": "Non-sovereign entity",
};

/** Number of years after which an indicator value is flagged as older data. */
export const OLDER_DATA_YEARS = 4;

export function isOlderData(year: number | null, latestYear: number): boolean {
  return year !== null && latestYear - year >= OLDER_DATA_YEARS;
}

/** "Dependent territory of", "Special administrative region of"… for entities with a parent state. */
export function parentRelation(entity: Entity): string | null {
  if (!entity.parentId) return null;
  switch (entity.sovereignty) {
    case "dependent-territory":
      return "Dependent territory of";
    case "special-administrative-region":
      return "Special administrative region of";
    default:
      return "Internationally recognized as part of";
  }
}
