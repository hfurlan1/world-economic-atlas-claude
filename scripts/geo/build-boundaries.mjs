#!/usr/bin/env node
/**
 * Builds the map boundary files from Natural Earth.
 *
 * Usage (from the project root):  npm run data:geo
 *
 * Input:  Natural Earth admin-0 countries, 1:10m, pinned release (NE_VERSION),
 *         simplified with mapshaper. Shared borders stay identical between
 *         neighbours because mapshaper simplifies the topology, not each shape.
 * Output:
 *   public/data/geo/boundaries.geojson    Polygons, properties { id, name, minor }.
 *   public/data/geo/label-points.geojson  One point per entity for labels and
 *                                         markers of very small entities.
 *   src/data/geo/boundary-index.json      Per-entity metadata used by the app
 *                                         (ISO codes, camera bounds, size flags).
 *
 * The generated files are committed, so the website never runs this script.
 * See docs/TECHNICAL_DECISIONS.md (TD-004) for the entity rules below.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mapshaper from "mapshaper";

const NE_VERSION = "v5.1.2";
const NE_URL = `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${NE_VERSION}/geojson/ne_10m_admin_0_countries.geojson`;
/** Share of vertices kept by the simplification (weighted Visvalingam). */
const SIMPLIFY_RETAIN = "5%";

/**
 * Areas leased to another state but under the host's sovereignty: merged
 * into the host's geometry.
 */
const MERGE_INTO_HOST = {
  KAB: "KAZ", // Baikonur (leased to Russia) → Kazakhstan
  USG: "CUB", // Guantanamo Bay Naval Base (leased to the USA) → Cuba
};

/**
 * Areas drawn as neutral land but not selectable: uninhabited, buffer or
 * disputed areas with no economic profile of their own.
 */
const MINOR_AREAS = new Set([
  "ESB", // Dhekelia Sovereign Base Area
  "WSB", // Akrotiri Sovereign Base Area
  "CNM", // UN Buffer Zone in Cyprus
  "BRI", // Brazilian Island (Brazil–Uruguay, indeterminate)
  "SPI", // Southern Patagonian Ice Field (Argentina–Chile, indeterminate)
  "BRT", // Bir Tawil (unclaimed)
  "UMI", // US Minor Outlying Islands (uninhabited)
  "CSI", // Coral Sea Islands (uninhabited)
  "PGA", // Spratly Islands (disputed)
  "CLP", // Clipperton Island (uninhabited)
  "BJN", // Bajo Nuevo Bank (disputed)
  "SER", // Serranilla Bank (disputed)
  "SCR", // Scarborough Shoal (disputed)
  "KAS", // Siachen Glacier (disputed India–Pakistan, uninhabited; owner decision, Phase 2)
]);

/** Entities smaller than this get a clickable point marker at world zoom. */
const SMALL_ENTITY_AREA_KM2 = 12_000;
/** A polygon counts toward the camera frame if it is at least this share of the entity's largest polygon. */
const MAIN_PART_SHARE = 0.25;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE_DIR = path.join(ROOT, "scripts/.cache");
const PUBLIC_GEO_DIR = path.join(ROOT, "public/data/geo");
const SRC_GEO_DIR = path.join(ROOT, "src/data/geo");

const EARTH_RADIUS_KM = 6371.0088;
const toRad = (deg) => (deg * Math.PI) / 180;
const round = (n, digits) => Number(n.toFixed(digits));
const FIELDS = ["ADM0_A3", "NAME_EN", "ISO_A2_EH", "ISO_A3_EH", "LABEL_X", "LABEL_Y", "LABELRANK"];

async function downloadSource() {
  await mkdir(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, `ne_10m_admin_0_countries_${NE_VERSION}.geojson`);
  if (!existsSync(file)) {
    console.log(`Downloading Natural Earth 10m ${NE_VERSION}…`);
    const res = await fetch(NE_URL);
    if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`);
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
  }
  return file;
}

/**
 * Merge leased areas into their hosts, simplify, and keep only the fields
 * we need. Properties of merged entities are restored from the host afterwards.
 */
async function prepareGeometry(inputFile) {
  const mergeExpr = `GROUP = (${JSON.stringify(MERGE_INTO_HOST)})[ADM0_A3] || ADM0_A3`;
  const cmd = [
    `-i "${inputFile}"`,
    `-filter-fields ${FIELDS.join(",")}`,
    `-each '${mergeExpr}'`,
    "-dissolve2 GROUP",
    `-simplify ${SIMPLIFY_RETAIN} weighted keep-shapes`,
    "-o out.geojson format=geojson precision=0.001",
  ].join(" ");
  const output = await mapshaper.applyCommands(cmd);
  return JSON.parse(output["out.geojson"].toString());
}

/** Area of a lon/lat ring on a sphere, in km² (always positive). */
function ringAreaKm2(ring) {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [lon1, lat1] = ring[i];
    const [lon2, lat2] = ring[i + 1];
    sum += toRad(lon2 - lon1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }
  return Math.abs((sum * EARTH_RADIUS_KM * EARTH_RADIUS_KM) / 2);
}

function polygonsOf(geometry) {
  if (!geometry) return [];
  if (geometry.type === "Polygon") return [geometry.coordinates];
  if (geometry.type === "MultiPolygon") return geometry.coordinates;
  return [];
}

const polygonAreaKm2 = (poly) => ringAreaKm2(poly[0]) - poly.slice(1).reduce((sum, hole) => sum + ringAreaKm2(hole), 0);

/**
 * Bounds used to frame an entity with the camera.
 * - Ignores small far-away parts (e.g. French Guiana when framing France).
 * - Handles entities crossing the antimeridian (Fiji, Russia's far east):
 *   the returned east longitude may exceed 180, which MapLibre accepts.
 */
function cameraBounds(polygons) {
  const parts = polygons.map((poly) => ({ area: ringAreaKm2(poly[0]), ring: poly[0] }));
  const largest = Math.max(...parts.map((p) => p.area));
  const main = parts.filter((p) => p.area >= largest * MAIN_PART_SHARE);
  const lons = main.flatMap((p) => p.ring.map(([lon]) => lon));
  const lats = main.flatMap((p) => p.ring.map(([, lat]) => lat));

  let west = Math.min(...lons);
  let east = Math.max(...lons);
  const shifted = lons.map((lon) => (lon < 0 ? lon + 360 : lon));
  const shiftedWest = Math.min(...shifted);
  const shiftedEast = Math.max(...shifted);
  if (shiftedEast - shiftedWest < east - west) {
    west = shiftedWest > 180 ? shiftedWest - 360 : shiftedWest;
    east = west + (shiftedEast - shiftedWest);
  }
  return [round(west, 3), round(Math.min(...lats), 3), round(east, 3), round(Math.max(...lats), 3)];
}

const cleanIso = (code) => (code && code !== "-99" ? code : null);

async function main() {
  const sourceFile = await downloadSource();
  const original = JSON.parse(await readFile(sourceFile, "utf8"));
  const originalProps = new Map(original.features.map((f) => [f.properties.ADM0_A3, f.properties]));
  const prepared = await prepareGeometry(sourceFile);

  const boundaries = { type: "FeatureCollection", features: [] };
  const labelPoints = { type: "FeatureCollection", features: [] };
  const index = {};

  for (const feature of prepared.features) {
    const id = feature.properties.GROUP;
    const p = originalProps.get(id);
    const polygons = polygonsOf(feature.geometry);
    if (!p || polygons.length === 0) throw new Error(`Unexpected feature: ${id}`);

    const minor = MINOR_AREAS.has(id);
    boundaries.features.push({
      type: "Feature",
      properties: { id, name: p.NAME_EN, minor },
      geometry: feature.geometry,
    });
    if (minor) continue;

    const areaKm2 = polygons.reduce((total, poly) => total + polygonAreaKm2(poly), 0);
    const isSmall = areaKm2 < SMALL_ENTITY_AREA_KM2;
    const labelPoint = [round(p.LABEL_X, 3), round(p.LABEL_Y, 3)];

    labelPoints.features.push({
      type: "Feature",
      properties: { id, name: p.NAME_EN, rank: p.LABELRANK, small: isSmall },
      geometry: { type: "Point", coordinates: labelPoint },
    });
    index[id] = {
      id,
      geoName: p.NAME_EN,
      iso2: cleanIso(p.ISO_A2_EH),
      iso3: cleanIso(p.ISO_A3_EH),
      labelPoint,
      bounds: cameraBounds(polygons),
      areaKm2: Math.round(areaKm2),
      isSmall,
    };
  }

  const meta = {
    source: "Natural Earth admin-0 countries 1:10m",
    version: NE_VERSION,
    url: NE_URL,
    simplification: `mapshaper -simplify ${SIMPLIFY_RETAIN} weighted keep-shapes`,
    entityCount: Object.keys(index).length,
  };

  await mkdir(PUBLIC_GEO_DIR, { recursive: true });
  await mkdir(SRC_GEO_DIR, { recursive: true });
  await writeFile(path.join(PUBLIC_GEO_DIR, "boundaries.geojson"), JSON.stringify(boundaries));
  await writeFile(path.join(PUBLIC_GEO_DIR, "label-points.geojson"), JSON.stringify(labelPoints));
  await writeFile(
    path.join(SRC_GEO_DIR, "boundary-index.json"),
    JSON.stringify({ meta, entities: index }, null, 1) + "\n",
  );

  const sizeKb = (await readFile(path.join(PUBLIC_GEO_DIR, "boundaries.geojson"))).length / 1024;
  const smallCount = Object.values(index).filter((e) => e.isSmall).length;
  console.log(
    `✓ ${meta.entityCount} selectable entities, ${MINOR_AREAS.size} minor areas, ` +
      `${smallCount} small (markers), boundaries ${sizeKb.toFixed(0)} KB`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
