#!/usr/bin/env node
/**
 * Checks the integrity of the atlas data files.
 *
 * Usage (from the project root):  npm run data:check
 *
 * Verifies that every entity on the map has a registry entry and
 * institutional data, that every classification uses only values defined in
 * src/config/, that parent states exist, and that the MASTER_SPEC rules hold
 * (one primary archetype, at most two secondary archetypes, a rationale, a
 * source and a review date). Exits with an error listing every problem.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ARCHETYPE_IDS, ARCHETYPES, UNCLASSIFIED } from "../../src/config/taxonomy.ts";
import {
  ECONOMIC_SYSTEMS,
  INSTITUTIONAL_STRUCTURES,
  PRODUCTIVE_STRUCTURES,
  REGIME_FORMS,
  REGIME_TYPES,
} from "../../src/config/dimensions.ts";
import { SOURCES } from "../../src/config/sources.ts";
import { INDICATOR_IDS, SECTOR_INDICATORS } from "../../src/config/indicators.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = async (relative) => JSON.parse(await readFile(path.join(ROOT, relative), "utf8"));

const SOVEREIGNTY = ["sovereign", "limited-recognition", "special-administrative-region", "dependent-territory", "other-non-sovereign"];
const CONTINENTS = ["Africa", "Antarctica", "Asia", "Europe", "North America", "Oceania", "South America"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const problems = [];
const check = (condition, message) => {
  if (!condition) problems.push(message);
};

const boundaries = (await readJson("src/data/geo/boundary-index.json")).entities;
const entities = (await readJson("src/data/entities/entities.json")).entities;
const institutional = (await readJson("src/data/classifications/institutional.json")).entities;
const analytical = (await readJson("src/data/classifications/analytical.json")).entities;
const indicatorsFile = await readJson("src/data/indicators/indicators.json");
const indicators = indicatorsFile.entities;
const [minYear, maxYear] = indicatorsFile.meta.yearRange;

// Registry ↔ map
for (const id of Object.keys(boundaries)) check(id in entities, `${id}: on the map but missing from entities.json`);
for (const [id, e] of Object.entries(entities)) {
  check(id in boundaries, `${id}: in entities.json but not on the map`);
  check(e.id === id, `${id}: id field mismatch`);
  check(typeof e.name === "string" && e.name.length > 0, `${id}: missing name`);
  check(SOVEREIGNTY.includes(e.sovereignty), `${id}: invalid sovereignty "${e.sovereignty}"`);
  check(CONTINENTS.includes(e.continent), `${id}: invalid continent "${e.continent}"`);
  check(Boolean(e.subregion), `${id}: missing subregion`);
  if (e.parentId) check(entities[e.parentId]?.sovereignty === "sovereign", `${id}: parent ${e.parentId} is not a sovereign entity`);
  if (["dependent-territory", "special-administrative-region"].includes(e.sovereignty)) {
    check(Boolean(e.parentId), `${id}: ${e.sovereignty} without parentId`);
  }
  if (e.sovereignty === "sovereign") check(!e.parentId, `${id}: sovereign entity with a parent`);
}

// Sourced institutional classifications
for (const id of Object.keys(entities)) {
  const record = institutional[id];
  if (!record) {
    problems.push(`${id}: missing institutional classification`);
    continue;
  }
  const { politicalRegime: regime, institutionalStructure: structure } = record;
  check(REGIME_TYPES.ids.includes(regime.regimeType), `${id}: invalid regimeType "${regime.regimeType}"`);
  for (const form of regime.regimeForms) check(REGIME_FORMS.ids.includes(form), `${id}: invalid regime form "${form}"`);
  const measured = !["not-applicable", "no-data"].includes(regime.regimeType);
  check(!measured || (regime.source in SOURCES && Number.isInteger(regime.year)), `${id}: regime type without source and year`);
  check(INSTITUTIONAL_STRUCTURES.ids.includes(structure.value), `${id}: invalid institutional structure "${structure.value}"`);
  if (structure.source) check(structure.source in SOURCES, `${id}: unknown source "${structure.source}"`);
}

// Analytical classifications
for (const [id, c] of Object.entries(analytical)) {
  check(id in entities, `${id}: analytical classification for an unknown entity`);
  check(c.primaryArchetype === UNCLASSIFIED || ARCHETYPE_IDS.includes(c.primaryArchetype), `${id}: invalid primary archetype "${c.primaryArchetype}"`);
  check(Array.isArray(c.secondaryArchetypes) && c.secondaryArchetypes.length <= 2, `${id}: more than two secondary archetypes`);
  for (const a of c.secondaryArchetypes) {
    check(ARCHETYPE_IDS.includes(a), `${id}: invalid secondary archetype "${a}"`);
    check(a !== c.primaryArchetype, `${id}: secondary archetype repeats the primary`);
  }
  if (c.primaryArchetype === UNCLASSIFIED) {
    // An unclassified record only documents why: no other dimension is assigned.
    check(c.secondaryArchetypes.length === 0 && c.economicSystem === null && c.productiveStructure.length === 0, `${id}: unclassified record with classification values`);
  } else {
    check(ECONOMIC_SYSTEMS.ids.includes(c.economicSystem), `${id}: invalid economic system "${c.economicSystem}"`);
    check(c.productiveStructure.length > 0, `${id}: empty productive structure`);
  }
  for (const p of c.productiveStructure) check(PRODUCTIVE_STRUCTURES.ids.includes(p), `${id}: invalid productive structure "${p}"`);
  check(typeof c.rationale === "string" && c.rationale.length >= 40, `${id}: rationale missing or too short`);
  check(c.sources.length > 0 && c.sources.every((s) => s in SOURCES), `${id}: missing or unknown sources`);
  check(["provisional", "reviewed"].includes(c.status), `${id}: invalid status "${c.status}"`);
  check(DATE.test(c.reviewDate), `${id}: invalid review date`);
}

// Indicators: every value has value + year + source, or is explicitly unavailable
const RANGES = {
  population: [0, 2e9],
  gdp: [0, 5e13],
  gdpPerCapita: [0, 1e6],
  hdi: [0, 1],
  gdpGrowth: [-60, 100],
  agricultureShare: [0, 100],
  industryShare: [0, 100],
  servicesShare: [0, 100],
};
for (const id of Object.keys(entities)) {
  const record = indicators[id];
  if (!record) {
    problems.push(`${id}: missing indicators`);
    continue;
  }
  for (const name of INDICATOR_IDS) {
    const v = record[name];
    if (!v) {
      problems.push(`${id}.${name}: missing`);
      continue;
    }
    if (v.status === "available") {
      const [low, high] = RANGES[name];
      check(typeof v.value === "number" && v.value >= low && v.value <= high, `${id}.${name}: value ${v.value} out of range`);
      check(Number.isInteger(v.year) && v.year >= minYear && v.year <= maxYear, `${id}.${name}: invalid year ${v.year}`);
      check(v.source in SOURCES, `${id}.${name}: unknown source "${v.source}"`);
    } else {
      check(v.status === "unavailable" && v.value === null && v.year === null && v.source === null, `${id}.${name}: invalid unavailable value`);
    }
  }
  const sectorYears = new Set(SECTOR_INDICATORS.map((name) => record[name]?.year));
  check(sectorYears.size === 1, `${id}: sector shares from different years`);
}

// Taxonomy configuration
const colors = new Set();
for (const archetype of Object.values(ARCHETYPES)) {
  check(/^#[0-9a-f]{6}$/i.test(archetype.color), `${archetype.id}: invalid color`);
  check(!colors.has(archetype.color), `${archetype.id}: duplicate color`);
  colors.add(archetype.color);
  for (const example of archetype.examples) {
    check(example in entities, `${archetype.id}: example ${example} is not an entity`);
    check(analytical[example]?.primaryArchetype === archetype.id, `${archetype.id}: example ${example} is not classified with this archetype`);
  }
}

if (problems.length > 0) {
  console.error(`✗ ${problems.length} data problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
const records = Object.values(analytical);
const unclassified = records.filter((c) => c.primaryArchetype === UNCLASSIFIED).length;
const provisional = records.filter((c) => c.status === "provisional" && c.primaryArchetype !== UNCLASSIFIED).length;
console.log(
  `✓ Data OK: ${Object.keys(entities).length} entities, ${records.length - unclassified} classified ` +
    `(${provisional} provisional), ${unclassified} documented as unclassified, ` +
    `${ARCHETYPE_IDS.length} archetypes, ${INDICATOR_IDS.length} indicators`,
);
