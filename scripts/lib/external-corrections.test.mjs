import assert from "node:assert/strict";
import test from "node:test";
import { applyExternalCorrection, buildCorrectionIndex } from "./external-corrections.mjs";

const index = buildCorrectionIndex([
  { source: "yuhonas", id: "Sumo_Deadlift", primary_muscles: ["glutes", "hamstrings", "lower back"], add_secondary: ["traps"] },
  { source: "wger", id: 184, primary_muscles: ["206_erector_spinae"], secondary_muscles: ["201_latissimus_dorsi"] },
  { source: "wger", id: 1, primary_muscles: [] },
  { source: "andere", id: 2, primary_muscles: ["x"] },
]);

test("Index enthält nur gültige Einträge", () => assert.equal(index.size, 2));

test("yuhonas: Primär ersetzt, Sekundär bereinigt und ergänzt, Original unverändert", () => {
  const ex = { yuhonas_id: "sumo_deadlift", primary_muscles: ["hamstrings"], secondary_muscles: ["glutes", "quadriceps"] };
  const out = applyExternalCorrection(ex, index);
  assert.deepEqual(out.primary_muscles, ["glutes", "hamstrings", "lower back"]);
  assert.deepEqual(out.secondary_muscles, ["quadriceps", "traps"]);
  assert.deepEqual(ex.primary_muscles, ["hamstrings"]);
});

test("wger: numerische ID, explizite Sekundärmuskeln", () => {
  const out = applyExternalCorrection({ wger_id: 184, primary_muscles: ["201_latissimus_dorsi"] }, index);
  assert.deepEqual(out.primary_muscles, ["206_erector_spinae"]);
  assert.deepEqual(out.secondary_muscles, ["201_latissimus_dorsi"]);
});

test("ohne Treffer oder ohne Index unverändert", () => {
  const ex = { yuhonas_id: "Romanian_Deadlift", primary_muscles: ["hamstrings"] };
  assert.equal(applyExternalCorrection(ex, index), ex);
  assert.equal(applyExternalCorrection(ex, new Map()), ex);
});
