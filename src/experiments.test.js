import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { calculate } from "./calculate.js";
import { experimentPages, parseExperiments } from "./experiments.js";
import { calculation, parseSamples, samplesPath } from "./utils/samples.js";

const samples = parseSamples(readFileSync(samplesPath, "utf8"));
const experiments = parseExperiments(
  readFileSync(new URL("../data/experiments.json", import.meta.url), "utf8"),
);

test("experiment pages are static lab-notebook files under experiments/", () => {
  const pages = experimentPages(experiments, samples);
  const hayk = calculation(samples, "hayk");
  const amount = calculate(hayk.text, hayk.alphabet).value.decompose.amount.value;
  const entry = pages["experiments/exp-001/index.html"];
  const index = pages["experiments/index.html"];

  assert.equal(typeof entry, "string");
  assert.match(entry, /<html lang="hy">/);
  assert.match(entry, /href="\.\.\/\.\.\/assets\/grakarg\.css"/);
  assert.match(entry, /class="g-header"/);
  assert.match(entry, /class="g-footer"/);
  assert.match(entry, /class="g-id g-id--experiment"/);
  assert.match(entry, /class="g-derivation"/);
  assert.match(entry, /class="g-letter"/);
  assert.match(entry, new RegExp(`class="g-val">${amount}`));
  assert.equal(entry.match(/<h1[\s>]/g).length, 1);
  assert.match(index, /href="\.\.\/assets\/grakarg\.css"/);
  assert.match(index, /class="g-card"/);
  assert.match(index, new RegExp(`#⟨${hayk.text}⟩ᴳ = ${amount}`));
  assert.match(index, /href="exp-001\/"/);
  assert.ok(index.indexOf("exp-003/") < index.indexOf("exp-001/"));
  assert.equal(index.match(/<h1[\s>]/g).length, 1);
  assert.match(pages["experiments/exp-001/index.html"], /href="\.\.\/exp-002\/"/);
  assert.equal(pages["experiments/exp-003/index.html"].includes("exp-004"), false);
});
