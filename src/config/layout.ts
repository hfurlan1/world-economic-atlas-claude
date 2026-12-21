/**
 * Shared layout sizes used both by components (CSS) and by the map camera,
 * which must leave room for the panels floating over the map.
 */

/** Width of the country side panel on desktop and tablet (px). */
export const SIDE_PANEL_WIDTH = 400;

/** Gap between floating panels and the edge of the map (px). */
export const PANEL_MARGIN = 16;

/** Width of the explore panel (search, filters, legend) on the left (px). */
export const EXPLORE_PANEL_WIDTH = 300;

/**
 * Layout modes of the map page, by viewport width:
 * - "phone" (< 640 px): country panel as a bottom sheet; explore panel opens over the map and starts closed.
 * - "compact" (640–1279 px, tablets and small laptops): side panels, but selecting a country folds the explore panel.
 * - "wide" (≥ 1280 px): both panels side by side.
 */
export type LayoutMode = "phone" | "compact" | "wide";

export const LAYOUT_BREAKPOINTS = { compact: 640, wide: 1280 } as const;

/** Height of the phone's bottom sheet, as a share of the map height (collapsed state). */
export const BOTTOM_SHEET_SHARE = 0.5;
