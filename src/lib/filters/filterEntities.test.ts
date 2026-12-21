/**
 * Unit tests for the filter logic. Run with `npm test`
 * (Node's built-in test runner; no extra dependency).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_FILTERS,
  countActiveFilters,
  matchesFilters,
  optionCounts,
  toggleFilterValue,
  type FilterableEntity,
  type FilterState,
} from "./filterEntities.ts";

const china: FilterableEntity = {
  id: "CHN",
  primaryArchetype: "state-capitalism",
  secondaryArchetypes: ["emerging-industrializing"],
  regimeType: "closed-autocracy",
  institutionalStructure: "one-party-socialist-republic",
  economicSystem: "state-capitalism",
  productiveStructure: ["industrial", "technology", "diversified"],
};
const brazil: FilterableEntity = {
  id: "BRA",
  primaryArchetype: "commodity-agro-export",
  secondaryArchetypes: ["emerging-industrializing"],
  regimeType: "electoral-democracy",
  institutionalStructure: "presidential-republic",
  economicSystem: "mixed-market",
  productiveStructure: ["agricultural", "extractive", "industrial", "diversified"],
};
const india: FilterableEntity = {
  id: "IND",
  primaryArchetype: "emerging-industrializing",
  secondaryArchetypes: [],
  regimeType: "electoral-autocracy",
  institutionalStructure: "parliamentary-republic",
  economicSystem: "mixed-market",
  productiveStructure: ["services", "industrial", "agricultural", "diversified"],
};
const greenland: FilterableEntity = {
  id: "GRL",
  primaryArchetype: "unclassified",
  secondaryArchetypes: [],
  regimeType: "not-applicable",
  institutionalStructure: "non-sovereign-government",
  economicSystem: null,
  productiveStructure: [],
};
const all = [china, brazil, india, greenland];
const ids = (filters: FilterState) => all.filter((e) => matchesFilters(e, filters)).map((e) => e.id);

test("no filters match everything", () => {
  assert.deepEqual(ids(EMPTY_FILTERS), ["CHN", "BRA", "IND", "GRL"]);
});

test("values within a group are alternatives (OR)", () => {
  const filters = { ...EMPTY_FILTERS, archetypes: ["state-capitalism", "commodity-agro-export"] } as FilterState;
  assert.deepEqual(ids(filters), ["CHN", "BRA"]);
});

test("groups combine with AND", () => {
  const filters: FilterState = { ...EMPTY_FILTERS, economicSystems: ["mixed-market"], regimeTypes: ["electoral-democracy"] };
  assert.deepEqual(ids(filters), ["BRA"]);
});

test("secondary archetypes count only when requested", () => {
  const primaryOnly: FilterState = { ...EMPTY_FILTERS, archetypes: ["emerging-industrializing"] };
  assert.deepEqual(ids(primaryOnly), ["IND"]);
  assert.deepEqual(ids({ ...primaryOnly, includeSecondary: true }), ["CHN", "BRA", "IND"]);
});

test("unclassified entities never match an economic-system filter", () => {
  assert.deepEqual(ids({ ...EMPTY_FILTERS, economicSystems: ["mixed-market", "state-capitalism"] }), ["CHN", "BRA", "IND"]);
});

test("unclassified can be filtered explicitly", () => {
  assert.deepEqual(ids({ ...EMPTY_FILTERS, archetypes: ["unclassified"] }), ["GRL"]);
});

test("productive structure matches any of the entity's tags", () => {
  assert.deepEqual(ids({ ...EMPTY_FILTERS, productiveStructures: ["services", "technology"] }), ["CHN", "IND"]);
});

test("toggle adds then removes a value", () => {
  const once = toggleFilterValue(EMPTY_FILTERS, "regimeTypes", "closed-autocracy");
  assert.deepEqual(once.regimeTypes, ["closed-autocracy"]);
  assert.equal(countActiveFilters(once), 1);
  assert.deepEqual(toggleFilterValue(once, "regimeTypes", "closed-autocracy").regimeTypes, []);
});

test("option counts respect the other groups but not their own", () => {
  const filters: FilterState = { ...EMPTY_FILTERS, economicSystems: ["mixed-market"], archetypes: ["emerging-industrializing"] };
  const counts = optionCounts(all, filters, "archetypes", ["emerging-industrializing", "commodity-agro-export", "state-capitalism"]);
  assert.deepEqual(counts, { "emerging-industrializing": 1, "commodity-agro-export": 1, "state-capitalism": 0 });
});
