/**
 * Colors used inside the MapLibre canvas.
 *
 * MapLibre draws with WebGL and cannot read CSS variables, so the map palette
 * is defined here in TypeScript. Values mirror the design tokens in
 * src/app/globals.css — keep both in sync.
 */
export const mapTheme = {
  ocean: "#0b1016",
  land: "#27303a",
  landHover: "#36414d",
  landSelected: "#3e4652",
  border: "#0b1016",
  coastHalo: "rgba(120, 150, 175, 0.10)",
  coastRipple: "rgba(120, 150, 175, 0.07)",
  accent: "#c9a96e",
  label: "#a19d93",
  labelStrong: "#e8e4da",
  labelHalo: "rgba(11, 16, 22, 0.85)",
  marker: "#4a5562",
  markerStroke: "rgba(232, 228, 218, 0.45)",
} as const;
