import type { Map as MapLibreMap } from "maplibre-gl";
import { SOURCE_IDS } from "./mapStyle";

export type EntityVisualState = { hover?: boolean; selected?: boolean; dimmed?: boolean };

/**
 * Each entity is drawn twice — as a polygon and as a label point / marker —
 * so its visual state (hover, selected, dimmed) is applied to both sources together.
 */
export function setEntityState(map: MapLibreMap, id: string, state: EntityVisualState): void {
  for (const source of [SOURCE_IDS.boundaries, SOURCE_IDS.labelPoints]) {
    map.setFeatureState({ source, id }, state);
  }
}
