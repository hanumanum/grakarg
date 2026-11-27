import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { experimentPages, parseExperiments } from "./experiments.js";
import { parseSamples, samplesPath } from "./utils/samples.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const experiments = parseExperiments(
  readFileSync(new URL("../data/experiments.json", import.meta.url), "utf8"),
);
const samples = parseSamples(readFileSync(samplesPath, "utf8"));
const pages = experimentPages(experiments, samples);

Object.entries(pages).forEach(([path, html]) => {
  const file = `${root}/${path}`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
});
