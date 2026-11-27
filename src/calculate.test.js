import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { calculate, compare, comparison, derivation } from "./calculate.js";
import { calculation, comparisonOf, parseSamples, samplesPath } from "./utils/samples.js";

const samples = parseSamples(readFileSync(samplesPath, "utf8"));
const hayk = calculation(samples, "hayk");
const hur = calculation(samples, "hur");
const hurGrabar = calculation(samples, "hur-grabar");
const ewEv = comparisonOf(samples, "ew-ev");

test("Grabar value of Հայկ reduces to 8 and atbash scores 9770", () => {
  const result = calculate(hayk.text, hayk.alphabet);

  assert.deepEqual(result.letters, {
    value: ["Հ", "Ա", "Յ", "Կ"],
    undefinedBy: [],
  });
  assert.equal(result.value.decompose.amount.value, 431);
  assert.equal(result.value.inherit.amount.value, 431);
  assert.equal(result.value.strict.amount.value, 431);
  assert.equal(result.value.decompose.reduced.value, 8);
  assert.equal(result.column.decompose.amount.value, 17);
  assert.equal(typeof result.serial.value, "number");
  assert.deepEqual(result.serial.undefinedBy, []);
  assert.equal(result.atbash.spelling.value, "ՅՔՀՆ");
  assert.equal(result.atbash.value.value, 9770);
  assert.equal(result.atbash.reduced.value, 5);
});

test("Ashkharabar Հուր is undefined in strict mode and defined when decomposed", () => {
  const result = calculate(hur.text, hur.alphabet);

  assert.equal(result.serial.value, 82);
  assert.equal(result.value.decompose.amount.value, 12670);
  assert.equal(result.value.inherit.amount.value, 12070);
  assert.deepEqual(result.value.strict.amount, {
    value: null,
    undefinedBy: ["Ու"],
  });
  assert.equal(result.value.strict.reduced.value, null);
});

test("Grabar letters of Հուր split ու", () => {
  const result = calculate(hurGrabar.text, hurGrabar.alphabet);

  assert.deepEqual(result.letters.value, ["Հ", "Ո", "Ւ", "Ր"]);
});

test("եւ and եվ are anagrams in Ashkharabar", () => {
  const result = compare(ewEv.left, ewEv.right, ewEv.alphabet);

  assert.equal(result.anagram.value, true);
  assert.deepEqual(result.anagram.undefinedBy, []);
});

test("derivation prints the Grabar value and its reduction", () => {
  const text = derivation(hayk.text, hayk.alphabet, "ascii");

  assert.match(text, /431/);
  assert.match(text, /9770/);
  assert.match(text, /atbash/);
});

test("comparison prints the anagram relation", () => {
  const text = comparison(ewEv.left, ewEv.right, ewEv.alphabet, "unicode");

  assert.match(text, /∼/);
});
