import type { FitBoundsOptions, LngLatBoundsLike } from "maplibre-gl";
import type { BoundaryEntry } from "@/lib/geo/boundaryIndex";

/** The global view: all inhabited continents, leaving most of Antarctica out of frame. */
export const WORLD_BOUNDS: LngLatBoundsLike = [
  [-168, -56],
  [190, 76],
];

export const MIN_ZOOM = 0.8;
/**
 * Narrow (phone) maps may zoom further out. In practice MapLibre's Mercator
 * view never lets the world become shorter than the screen, so on a portrait
 * phone the world view stays a little wider than the screen and is panned
 * sideways (about zoom 0.6 on an 844 px tall screen).
 */
export const MIN_ZOOM_NARROW = 0;

export function minZoomFor(mapWidth: number): number {
  return mapWidth < 640 ? MIN_ZOOM_NARROW : MIN_ZOOM;
}
export const MAX_ZOOM = 8;

/** Space kept free around a framed entity (pixels), before panel insets. */
const ENTITY_PADDING = { top: 90, bottom: 70, left: 70, right: 70 };
/** Panel insets are ignored when they would leave less than this share of the map for the entity. */
const MIN_FREE_SHARE = 0.4;

/** Space (px) covered by floating panels on each side of the map (bottom: the phone's bottom sheet). */
export type MapInsets = { left: number; right: number; bottom: number };

/** Size of the map container in pixels. */
export type MapSize = { width: number; height: number };

/** Small entities are framed less tightly so their surroundings stay visible. */
const MAX_ZOOM_SMALL_ENTITY = 5.5;
const MAX_ZOOM_ENTITY = 5.5;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function usableInsets(size: MapSize, insets: MapInsets): MapInsets {
  const fitsWidth = size.width - insets.left - insets.right >= size.width * MIN_FREE_SHARE;
  const fitsHeight = size.height - insets.bottom >= size.height * MIN_FREE_SHARE;
  return {
    left: fitsWidth ? insets.left : 0,
    right: fitsWidth ? insets.right : 0,
    bottom: fitsHeight ? insets.bottom : 0,
  };
}

/** Keeps the fixed padding from swallowing a small (phone-sized) map. */
function scaledPadding(size: MapSize, padding: { top: number; bottom: number; left: number; right: number }) {
  const factor = size.width < 640 ? 0.4 : 1;
  return {
    top: Math.round(padding.top * factor),
    bottom: Math.round(padding.bottom * factor),
    left: Math.round(padding.left * factor),
    right: Math.round(padding.right * factor),
  };
}

/** Camera options for the world view; like entityFrame, it leaves room for the panels when the map is wide enough. */
export function worldViewOptions(size: MapSize, insets: MapInsets): FitBoundsOptions {
  const usable = usableInsets(size, insets);
  return {
    padding: { top: 70, bottom: 30 + usable.bottom, left: 20 + usable.left, right: 20 + usable.right },
    duration: prefersReducedMotion() ? 0 : 1200,
  };
}

/**
 * Camera frame for an entity. The space taken by the floating panels (explore
 * panel on the left, country panel on the right or, on phones, at the bottom)
 * is added to the padding,
 * so the entity is framed in the visible part of the map — unless the map is
 * too narrow, in which case the panels are allowed to overlap it.
 */
export function entityFrame(
  entry: BoundaryEntry,
  size: MapSize,
  insets: MapInsets,
): { bounds: LngLatBoundsLike; options: FitBoundsOptions } {
  const usable = usableInsets(size, insets);
  const padding = scaledPadding(size, ENTITY_PADDING);
  const [west, south, east, north] = entry.bounds;
  return {
    bounds: [
      [west, south],
      [east, north],
    ],
    options: {
      padding: {
        top: padding.top,
        bottom: padding.bottom + usable.bottom,
        left: padding.left + usable.left,
        right: padding.right + usable.right,
      },
      maxZoom: entry.isSmall ? MAX_ZOOM_SMALL_ENTITY : MAX_ZOOM_ENTITY,
      duration: prefersReducedMotion() ? 0 : 1400,
      essential: true,
    },
  };
}
