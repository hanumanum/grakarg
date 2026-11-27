#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { comparison, derivation } from "./calculate.js";
import { parseSamples, samplesPath } from "./utils/samples.js";

const usage = `grakarg — TirN calculations via tirjs

  grakarg [text ...] [--alphabet G|A] [--format unicode|ascii]
  grakarg compare <left> <right> [--alphabet G|A] [--format unicode|ascii]

With no text, runs every calculation and comparison in data/samples.json.
`;

const showSamples = (samples, format) =>
  [
    ...samples.calculations.map((item) => derivation(item.text, item.alphabet, format)),
    ...samples.comparisons.map((item) =>
      comparison(item.left, item.right, item.alphabet, format),
    ),
  ].join("\n\n");

const readOptions = (argv) => {
  const positional = [];
  let alphabet = "G";
  let format = "unicode";

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") return { help: true };
    if (arg === "--alphabet" || arg === "-a") {
      alphabet = argv[index + 1];
      index += 1;
      continue;
    }
    if (arg === "--format" || arg === "-f") {
      format = argv[index + 1];
      index += 1;
      continue;
    }
    positional.push(arg);
  }

  return { help: false, positional, alphabet, format };
};

const fail = (message) => {
  console.error(message);
  process.exitCode = 1;
};

const run = () => {
  const options = readOptions(process.argv.slice(2));
  if (options.help) {
    console.log(usage);
    return;
  }
  if (options.alphabet !== "G" && options.alphabet !== "A") {
    fail("alphabet must be G (Grabar) or A (Ashkharabar)");
    return;
  }
  if (options.format !== "unicode" && options.format !== "ascii") {
    fail("format must be unicode or ascii");
    return;
  }

  const [command, ...rest] = options.positional;
  if (command === undefined) {
    const samples = parseSamples(readFileSync(samplesPath, "utf8"));
    console.log(showSamples(samples, options.format));
    return;
  }

  if (command === "compare") {
    const [left, right] = rest;
    if (left === undefined || right === undefined) {
      fail("compare needs two texts");
      return;
    }
    console.log(comparison(left, right, options.alphabet, options.format));
    return;
  }

  console.log(derivation(options.positional.join(" "), options.alphabet, options.format));
};

try {
  run();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
