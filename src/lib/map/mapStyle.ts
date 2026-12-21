import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";
import { mapTheme } from "./mapTheme";
import { DIMMED_OPACITY, archetypeFillColor, displayNameExpression, type VariantColors } from "./thematicLayer";

/** Unclassified markers are drawn lighter than land so they stay visible on the ocean. */
const UNCLASSIFIED_MARKER: VariantColors = { base: mapTheme.marker, hover: mapTheme.landHover, selected: mapTheme.accent };

/**
 * The MapLibre "style" describes everything drawn on the map: where the data
 * comes from (sources) and how each piece is painted (layers, bottom to top).
 */

export const SOURCE_IDS = {
  boundaries: "boundaries",
  labelPoints: "label-points",
} as const;

export const LAYER_IDS = {
  background: "background",
  coastRipple: "coast-ripple",
  coastHalo: "coast-halo",
  fill: "entity-fill",
  borders: "entity-borders",
  selectedOutline: "entity-selected-outline",
  markers: "small-entity-markers",
  labelsMajor: "labels-major",
  labelsMinor: "labels-minor",
  labelsSmall: "labels-small",
} as const;

/** Layers that respond to hover and click. */
export const INTERACTIVE_LAYERS = [LAYER_IDS.markers, LAYER_IDS.fill];

const GLYPHS_URL = "/fonts/glyphs/{fontstack}/{range}.pbf";
const LABEL_FONT = ["Noto Sans Regular"];
const LABEL_FONT_STRONG = ["Noto Sans Medium"];

/** Picks a value depending on the feature's hover / selected state. */
function byState(selected: string | number, hover: string | number, base: string | number): ExpressionSpecification {
  return [
    "case",
    ["boolean", ["feature-state", "selected"], false],
    selected,
    ["boolean", ["feature-state", "hover"], false],
    hover,
    base,
  ];
}

/** Opacity that fades entities outside the highlighted group. */
function dimmable(base: number): ExpressionSpecification {
  return ["case", ["boolean", ["feature-state", "dimmed"], false], base * DIMMED_OPACITY, base];
}

function labelColor(): ExpressionSpecification {
  // Selected labels use the strong ink, not the accent: brass text would vanish on warm archetype colors.
  return byState(mapTheme.labelStrong, mapTheme.labelStrong, mapTheme.label) as ExpressionSpecification;
}

export function buildMapStyle(): StyleSpecification {
  const fillColor = archetypeFillColor();
  const markerColor = archetypeFillColor(UNCLASSIFIED_MARKER);
  const labelText = displayNameExpression();
  const labelPaint = {
    "text-color": labelColor(),
    "text-halo-color": mapTheme.labelHalo,
    "text-halo-width": 1,
    "text-halo-blur": 0.6,
    "text-opacity": dimmable(1),
  };
  return {
    version: 8,
    glyphs: GLYPHS_URL,
    sources: {
      [SOURCE_IDS.boundaries]: {
        type: "geojson",
        data: "/data/geo/boundaries.geojson",
        promoteId: "id",
        attribution: "Boundaries: Natural Earth",
      },
      [SOURCE_IDS.labelPoints]: {
        type: "geojson",
        data: "/data/geo/label-points.geojson",
        promoteId: "id",
      },
    },
    layers: [
      { id: LAYER_IDS.background, type: "background", paint: { "background-color": mapTheme.ocean } },

      // Two soft lines around every coast, evoking the ripples of printed sea charts.
      {
        id: LAYER_IDS.coastRipple,
        type: "line",
        source: SOURCE_IDS.boundaries,
        paint: {
          "line-color": mapTheme.coastRipple,
          "line-width": 1,
          "line-gap-width": ["interpolate", ["linear"], ["zoom"], 1, 7, 6, 18],
        },
      },
      {
        id: LAYER_IDS.coastHalo,
        type: "line",
        source: SOURCE_IDS.boundaries,
        paint: {
          "line-color": mapTheme.coastHalo,
          "line-width": ["interpolate", ["linear"], ["zoom"], 1, 4, 6, 10],
          "line-blur": 3,
        },
      },

      {
        id: LAYER_IDS.fill,
        type: "fill",
        source: SOURCE_IDS.boundaries,
        paint: {
          // Colored by primary economic archetype (src/config/taxonomy.ts).
          "fill-color": fillColor,
          "fill-opacity": dimmable(1),
          "fill-opacity-transition": { duration: 250 },
          "fill-antialias": true,
        },
      },
      {
        id: LAYER_IDS.borders,
        type: "line",
        source: SOURCE_IDS.boundaries,
        paint: {
          "line-color": mapTheme.border,
          "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.5, 6, 1.2],
        },
      },
      {
        id: LAYER_IDS.selectedOutline,
        type: "line",
        source: SOURCE_IDS.boundaries,
        paint: {
          "line-color": mapTheme.accent,
          "line-width": ["interpolate", ["linear"], ["zoom"], 1, 1.2, 6, 2],
          "line-opacity": ["case", ["boolean", ["feature-state", "selected"], false], 1, 0],
        },
      },

      // Point markers so that microstates and small islands stay clickable.
      {
        id: LAYER_IDS.markers,
        type: "circle",
        source: SOURCE_IDS.labelPoints,
        filter: ["==", ["get", "small"], true],
        paint: {
          "circle-radius": byState(5, 4.5, 3.2),
          "circle-color": markerColor,
          "circle-stroke-color": byState(mapTheme.accent, mapTheme.labelStrong, mapTheme.markerStroke),
          "circle-stroke-width": 1,
          // A zoom curve must be the outermost expression, so dimming goes inside its stops.
          "circle-opacity": ["interpolate", ["linear"], ["zoom"], 5, dimmable(1), 7, dimmable(0.35)],
          "circle-stroke-opacity": ["interpolate", ["linear"], ["zoom"], 5, dimmable(1), 7, dimmable(0.35)],
        },
      },

      // Labels in three bands, so the world view is not crowded.
      {
        id: LAYER_IDS.labelsMajor,
        type: "symbol",
        source: SOURCE_IDS.labelPoints,
        filter: ["all", ["==", ["get", "small"], false], ["<=", ["get", "rank"], 2]],
        layout: {
          "text-field": labelText,
          "text-font": LABEL_FONT_STRONG,
          "text-size": ["interpolate", ["linear"], ["zoom"], 0.8, 8.5, 5, 14],
          "text-transform": "uppercase",
          "text-letter-spacing": 0.08,
          "text-max-width": 8,
          "symbol-sort-key": ["get", "rank"],
        },
        paint: labelPaint,
      },
      {
        id: LAYER_IDS.labelsMinor,
        type: "symbol",
        source: SOURCE_IDS.labelPoints,
        filter: ["all", ["==", ["get", "small"], false], [">", ["get", "rank"], 2]],
        minzoom: 2.8,
        layout: {
          "text-field": labelText,
          "text-font": LABEL_FONT,
          "text-size": ["interpolate", ["linear"], ["zoom"], 2.8, 10, 6, 13],
          "text-max-width": 8,
          "symbol-sort-key": ["get", "rank"],
        },
        paint: labelPaint,
      },
      {
        id: LAYER_IDS.labelsSmall,
        type: "symbol",
        source: SOURCE_IDS.labelPoints,
        filter: ["==", ["get", "small"], true],
        minzoom: 3.8,
        layout: {
          "text-field": labelText,
          "text-font": LABEL_FONT,
          "text-size": 10.5,
          "text-variable-anchor": ["left", "right", "top", "bottom"],
          "text-radial-offset": 0.7,
          "text-max-width": 7,
          "symbol-sort-key": ["get", "rank"],
        },
        paint: labelPaint,
      },
    ],
  };
}
