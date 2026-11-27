import { fileURLToPath } from "node:url";

export const samplesPath = fileURLToPath(new URL("../../data/samples.json", import.meta.url));

const asCalculation = (item) => ({
  id: item.id,
  text: item.text,
  alphabet: item.alphabet,
});

const asComparison = (item) => ({
  id: item.id,
  left: item.left,
  right: item.right,
  alphabet: item.alphabet,
});

export const parseSamples = (json) => {
  const data = JSON.parse(json);
  return {
    calculations: data.calculations.map(asCalculation),
    comparisons: data.comparisons.map(asComparison),
  };
};

export const calculation = (samples, id) =>
  samples.calculations.find((item) => item.id === id);

export const comparisonOf = (samples, id) =>
  samples.comparisons.find((item) => item.id === id);
