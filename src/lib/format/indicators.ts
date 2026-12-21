import type { IndicatorFormat } from "@/config/indicators";

/**
 * Turns raw indicator values into short, readable text.
 * All formatting uses English conventions (the interface language).
 */

export const UNAVAILABLE_TEXT = "Data unavailable";

const LARGE_UNITS: [number, string][] = [
  [1e12, "trillion"],
  [1e9, "billion"],
  [1e6, "million"],
];

/** 212_812_405 → "212.8 million"; 56_831 → "56,831". */
function compact(value: number): string {
  for (const [size, name] of LARGE_UNITS) {
    if (Math.abs(value) >= size) {
      const scaled = value / size;
      const digits = Math.abs(scaled) >= 100 ? 0 : Math.abs(scaled) >= 10 ? 1 : 2;
      return `${scaled.toLocaleString("en-US", { maximumFractionDigits: digits })} ${name}`;
    }
  }
  return Math.round(value).toLocaleString("en-US");
}

export function formatIndicatorValue(value: number | null, format: IndicatorFormat): string {
  if (value === null || !Number.isFinite(value)) return UNAVAILABLE_TEXT;
  switch (format) {
    case "count":
      return compact(value);
    case "usd-large":
      return `$${compact(value)}`;
    case "usd":
      return `$${Math.round(value).toLocaleString("en-US")}`;
    case "index":
      return value.toFixed(3);
    case "percent-change":
      return `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(1)}%`;
    case "percent-share":
      return `${value.toFixed(1)}%`;
    case "years":
      return `${value.toFixed(1)} years`;
  }
}

/** UNDP Human Development Index tier of a value (HDR thresholds). */
export function hdiTier(value: number | null): string | null {
  if (value === null) return null;
  if (value >= 0.8) return "Very high";
  if (value >= 0.7) return "High";
  if (value >= 0.55) return "Medium";
  return "Low";
}
