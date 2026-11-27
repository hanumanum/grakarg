import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { calculation, comparisonOf, parseSamples, samplesPath } from "./samples.js";

test("sample helpers live in src/utils", () => {
  const path = fileURLToPath(new URL("./samples.js", import.meta.url));
  assert.equal(path.endsWith("/src/utils/samples.js"), true);
});

test("calculation and experiment inputs are read from data/samples.json", () => {
  const samples = parseSamples(readFileSync(samplesPath, "utf8"));
  const hayk = calculation(samples, "hayk");
  const hur = calculation(samples, "hur");
  const hurGrabar = calculation(samples, "hur-grabar");
  const ewEv = comparisonOf(samples, "ew-ev");

  assert.equal(samplesPath.endsWith("/data/samples.json"), true);
  assert.deepEqual(hayk, { id: "hayk", text: "Հայկ", alphabet: "G" });
  assert.deepEqual(hur, { id: "hur", text: "Հուր", alphabet: "A" });
  assert.deepEqual(hurGrabar, { id: "hur-grabar", text: "Հուր", alphabet: "G" });
  assert.deepEqual(ewEv, { id: "ew-ev", left: "եւ", right: "եվ", alphabet: "A" });
});
