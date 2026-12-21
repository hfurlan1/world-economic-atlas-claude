import type { FitBoundsOptions, LngLatBoundsLike } from "maplibre-gl";
import type { BoundaryEntry } from "@/lib/geo/boundaryIndex";

/** The global view: all inhabited continents, leaving most of Antarctica out of frame. */
export const WORLD_BOUNDS: LngLatBoundsLike = [
  [-168, -56],
  [190, 76],
];

export const MIN_ZOOM = 0.8;
export const MAX_ZOOM = 8;

/** Space kept free around a framed entity (pixels), before panel insets. */
const ENTITY_PADDING = { top: 90, bottom: 70, left: 70, right: 70 };
/** Panel insets are ignored when they would leave less than this share of the map for the entity. */
const MIN_FREE_SHARE = 0.4;

/** Width (px) covered by floating panels on each side of the map. */
export type MapInsets = { left: number; right: number };

/** Small entities are framed less tightly so their surroundings stay visible. */
const MAX_ZOOM_SMALL_ENTITY = 5.5;
const MAX_ZOOM_ENTITY = 5.5;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function usableInsets(mapWidth: number, insets: MapInsets): MapInsets {
  const fits = mapWidth - insets.left - insets.right >= mapWidth * MIN_FREE_SHARE;
  return fits ? insets : { left: 0, right: 0 };
}

/** Camera options for the world view; like entityFrame, it leaves room for the panels when the map is wide enough. */
export function worldViewOptions(mapWidth: number, insets: MapInsets): FitBoundsOptions {
  const usable = usableInsets(mapWidth, insets);
  return {
    padding: { top: 70, bottom: 30, left: 20 + usable.left, right: 20 + usable.right },
    duration: prefersReducedMotion() ? 0 : 1200,
  };
}

/**
 * Camera frame for an entity. The widths of the floating panels (explore
 * panel on the left, country panel on the right) are added to the padding,
 * so the entity is framed in the visible part of the map — unless the map is
 * too narrow, in which case the panels are allowed to overlap it.
 */
export function entityFrame(
  entry: BoundaryEntry,
  mapWidth: number,
  insets: MapInsets,
): { bounds: LngLatBoundsLike; options: FitBoundsOptions } {
  const usable = usableInsets(mapWidth, insets);
  const [west, south, east, north] = entry.bounds;
  return {
    bounds: [
      [west, south],
      [east, north],
    ],
    options: {
      padding: {
        ...ENTITY_PADDING,
        left: ENTITY_PADDING.left + usable.left,
        right: ENTITY_PADDING.right + usable.right,
      },
      maxZoom: entry.isSmall ? MAX_ZOOM_SMALL_ENTITY : MAX_ZOOM_ENTITY,
      duration: prefersReducedMotion() ? 0 : 1400,
      essential: true,
    },
  };
}
