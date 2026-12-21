import type { FitBoundsOptions, LngLatBoundsLike } from "maplibre-gl";
import type { BoundaryEntry } from "@/lib/geo/boundaryIndex";

/** The global view: all inhabited continents, leaving most of Antarctica out of frame. */
export const WORLD_BOUNDS: LngLatBoundsLike = [
  [-168, -56],
  [190, 76],
];

export const MIN_ZOOM = 0.8;
export const MAX_ZOOM = 8;

/** Space kept free around a framed entity (pixels). */
const ENTITY_PADDING = { top: 90, bottom: 70, left: 70, right: 70 };

/** Small entities are framed less tightly so their surroundings stay visible. */
const MAX_ZOOM_SMALL_ENTITY = 5.5;
const MAX_ZOOM_ENTITY = 5.5;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function worldViewOptions(): FitBoundsOptions {
  return { padding: { top: 70, bottom: 30, left: 20, right: 20 }, duration: prefersReducedMotion() ? 0 : 1200 };
}

export function entityFrame(entry: BoundaryEntry): { bounds: LngLatBoundsLike; options: FitBoundsOptions } {
  const [west, south, east, north] = entry.bounds;
  return {
    bounds: [
      [west, south],
      [east, north],
    ],
    options: {
      padding: ENTITY_PADDING,
      maxZoom: entry.isSmall ? MAX_ZOOM_SMALL_ENTITY : MAX_ZOOM_ENTITY,
      duration: prefersReducedMotion() ? 0 : 1400,
      essential: true,
    },
  };
}
