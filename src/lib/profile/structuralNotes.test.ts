/**
 * Unit tests for the structural-note rules. Run with `npm test`.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { STRUCTURAL_NOTE_RULES, type StructuralNoteRule } from "../../config/structuralNotes.ts";
import { evaluateStructuralNotes, type IndicatorLookup } from "./structuralNotes.ts";
import type { IndicatorValue } from "../../types/atlas.ts";

const value = (v: number, year = 2023): IndicatorValue => ({
  value: v,
  year,
  source: "world-bank-wdi",
  status: "available",
  note: null,
});
const unavailable: IndicatorValue = { value: null, year: null, source: null, status: "unavailable", note: null };

const lookupFrom =
  (values: Record<string, IndicatorValue>): IndicatorLookup =>
  (id) =>
    values[id];

const ids = (rules: StructuralNoteRule[], values: Record<string, IndicatorValue>) =>
  evaluateStructuralNotes(rules, lookupFrom(values)).map((note) => note.rule.id);

test("a threshold rule fires at the threshold and not below it", () => {
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { fuelExports: value(50) }), ["fuel-export-concentration"]);
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { fuelExports: value(49.9) }), []);
});

test("'below' rules fire strictly under the threshold", () => {
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { hdi: value(0.549) }), ["low-human-development"]);
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { hdi: value(0.55) }), []);
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { hdi: value(0.8) }), ["very-high-human-development"]);
});

test("summed rules add their indicators and report the total", () => {
  const notes = evaluateStructuralNotes(
    STRUCTURAL_NOTE_RULES,
    lookupFrom({ foodExports: value(45), agriRawExports: value(20) }),
  );
  const agri = notes.find((n) => n.rule.id === "agricultural-export-concentration");
  assert.equal(agri?.value, 65);
  assert.equal(agri?.year, 2023);
  assert.deepEqual(agri?.sources, ["world-bank-wdi"]);
});

test("missing data never produces a note", () => {
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { fuelExports: unavailable, hdi: unavailable }), []);
  // Half of a summed rule missing: no note.
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { foodExports: value(70), agriRawExports: unavailable }), []);
});

test("values from different years are not combined", () => {
  assert.deepEqual(ids(STRUCTURAL_NOTE_RULES, { foodExports: value(45, 2022), agriRawExports: value(20, 2023) }), []);
});

test("'each-below' fires when every share is under the threshold and reports the largest", () => {
  const diversified = {
    manufacturedExports: value(35),
    foodExports: value(30),
    fuelExports: value(10),
    oresMetalsExports: value(15),
    agriRawExports: value(5),
  };
  const notes = evaluateStructuralNotes(STRUCTURAL_NOTE_RULES, lookupFrom(diversified));
  const note = notes.find((n) => n.rule.id === "diversified-merchandise-exports");
  assert.equal(note?.value, 35);
  assert.equal(note?.indicator, "manufacturedExports");
  assert.deepEqual(
    ids(STRUCTURAL_NOTE_RULES, { ...diversified, manufacturedExports: value(40) }).includes("diversified-merchandise-exports"),
    false,
  );
});

test("extra requirements must also hold, and are not met by missing data", () => {
  const rule = "manufacturing-export-base";
  assert.ok(ids(STRUCTURAL_NOTE_RULES, { manufacturedExports: value(85), manufacturingShare: value(20) }).includes(rule));
  assert.ok(!ids(STRUCTURAL_NOTE_RULES, { manufacturedExports: value(85), manufacturingShare: value(4) }).includes(rule));
  assert.ok(!ids(STRUCTURAL_NOTE_RULES, { manufacturedExports: value(85) }).includes(rule));
});

test("every rule reads at least one indicator and has a unique id", () => {
  const seen = new Set<string>();
  for (const rule of STRUCTURAL_NOTE_RULES) {
    assert.ok(rule.indicators.length > 0, rule.id);
    assert.ok(!seen.has(rule.id), `duplicate ${rule.id}`);
    seen.add(rule.id);
  }
});
