import type { FitBoundsOptions, LngLatBoundsLike } from "maplibre-gl";
import { PANEL_MARGIN, SIDE_PANEL_WIDTH } from "@/config/layout";
import type { BoundaryEntry } from "@/lib/geo/boundaryIndex";

/** The global view: all inhabited continents, leaving most of Antarctica out of frame. */
export const WORLD_BOUNDS: LngLatBoundsLike = [
  [-168, -56],
  [190, 76],
];

export const MIN_ZOOM = 0.8;
export const MAX_ZOOM = 8;

/**
 * Space kept free around a framed entity (pixels). The right side also
 * leaves room for the country side panel, which opens on selection.
 */
const ENTITY_PADDING = { top: 90, bottom: 70, left: 70, right: 70 };
const PANEL_ALLOWANCE = SIDE_PANEL_WIDTH + PANEL_MARGIN;

/** Small entities are framed less tightly so their surroundings stay visible. */
const MAX_ZOOM_SMALL_ENTITY = 5.5;
const MAX_ZOOM_ENTITY = 5.5;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function worldViewOptions(): FitBoundsOptions {
  return { padding: { top: 70, bottom: 30, left: 20, right: 20 }, duration: prefersReducedMotion() ? 0 : 1200 };
}

/**
 * Camera frame for an entity. On maps wide enough to show the side panel next
 * to the entity, the panel's width is added to the right padding.
 */
export function entityFrame(
  entry: BoundaryEntry,
  mapWidth: number,
): { bounds: LngLatBoundsLike; options: FitBoundsOptions } {
  const [west, south, east, north] = entry.bounds;
  return {
    bounds: [
      [west, south],
      [east, north],
    ],
    options: {
      padding: {
        ...ENTITY_PADDING,
        right: ENTITY_PADDING.right + (mapWidth >= PANEL_ALLOWANCE * 2 ? PANEL_ALLOWANCE : 0),
      },
      maxZoom: entry.isSmall ? MAX_ZOOM_SMALL_ENTITY : MAX_ZOOM_ENTITY,
      duration: prefersReducedMotion() ? 0 : 1400,
      essential: true,
    },
  };
}
