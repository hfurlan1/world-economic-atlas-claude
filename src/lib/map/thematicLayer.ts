import type { ExpressionSpecification } from "maplibre-gl";
import { ARCHETYPES, UNCLASSIFIED } from "@/config/taxonomy";
import { getAllEntities, primaryArchetypeOf } from "@/lib/data/atlasData";
import { getBoundary } from "@/lib/geo/boundaryIndex";
import { mapTheme } from "./mapTheme";

/**
 * Turns the atlas data into MapLibre expressions: the archetype color of each
 * entity, and its curated display name for map labels.
 *
 * MapLibre "match" expressions work like a lookup table evaluated on the GPU:
 * ["match", ["get", "id"], "CHN", "#c7664c", "BRA", "#938518", …, fallback].
 */

type ColorVariant = "base" | "hover" | "selected";
export type VariantColors = Record<ColorVariant, string>;

/** Mixes a hex color with white (amount 0–1). Used for hover / selected tints. */
function tint(hex: string, amount: number): string {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16);
    return Math.round(value + (255 - value) * amount)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

const VARIANT_TINT: Record<ColorVariant, number> = { base: 0, hover: 0.15, selected: 0.22 };
const UNCLASSIFIED_LAND: VariantColors = {
  base: mapTheme.land,
  hover: mapTheme.landHover,
  selected: mapTheme.landSelected,
};

function archetypeColorExpression(variant: ColorVariant, unclassified: VariantColors): ExpressionSpecification | string {
  const pairs: string[] = [];
  for (const entity of getAllEntities()) {
    const archetype = primaryArchetypeOf(entity.id);
    if (archetype === UNCLASSIFIED) continue;
    pairs.push(entity.id, tint(ARCHETYPES[archetype].color, VARIANT_TINT[variant]));
  }
  if (pairs.length === 0) return unclassified[variant];
  return ["match", ["get", "id"], ...pairs, unclassified[variant]] as unknown as ExpressionSpecification;
}

/** Color by primary archetype, reacting to hover and selection. */
export function archetypeFillColor(unclassified: VariantColors = UNCLASSIFIED_LAND): ExpressionSpecification {
  return [
    "case",
    ["boolean", ["feature-state", "selected"], false],
    archetypeColorExpression("selected", unclassified),
    ["boolean", ["feature-state", "hover"], false],
    archetypeColorExpression("hover", unclassified),
    archetypeColorExpression("base", unclassified),
  ] as unknown as ExpressionSpecification;
}

/** Label text: the registry's display name where it differs from Natural Earth's. */
export function displayNameExpression(): ExpressionSpecification {
  const pairs: string[] = [];
  for (const entity of getAllEntities()) {
    if (getBoundary(entity.id)?.geoName !== entity.name) pairs.push(entity.id, entity.name);
  }
  if (pairs.length === 0) return ["get", "name"];
  return ["match", ["get", "id"], ...pairs, ["get", "name"]] as unknown as ExpressionSpecification;
}

/** Lower opacity for entities outside the highlighted group (legend hover; filters in Phase 5). */
export const DIMMED_OPACITY = 0.22;
