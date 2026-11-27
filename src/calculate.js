import {
  columnSumAll,
  derive,
  isAnagram,
  letters,
  permute,
  reduce,
  sameColumnSum,
  sameSerial,
  sameValue,
  serial,
  value,
  valueAll,
} from "tirjs";

const MODES = ["decompose", "inherit", "strict"];

const reduced = (amount) =>
  amount.value === null
    ? { value: null, undefinedBy: amount.undefinedBy }
    : { value: reduce(amount.value), undefinedBy: [] };

const byMode = (amounts) =>
  Object.fromEntries(
    MODES.map((mode) => [
      mode,
      { amount: amounts[mode], reduced: reduced(amounts[mode]) },
    ]),
  );

const cipherValue = (spelling, alphabet) =>
  spelling.letters === null
    ? { value: null, undefinedBy: spelling.undefinedBy }
    : value(spelling, { alphabet, mode: "decompose" });

export const calculate = (text, alphabet) => {
  const spelled = letters(text, { alphabet });
  const atbash = permute(text, "atbash", { alphabet });
  const atbashAmount = cipherValue(atbash, alphabet);

  return {
    text,
    alphabet,
    letters: spelled,
    serial: serial(text, { alphabet }),
    value: byMode(valueAll(text, { alphabet })),
    column: byMode(columnSumAll(text, { alphabet })),
    atbash: {
      spelling: atbash,
      value: atbashAmount,
      reduced: reduced(atbashAmount),
    },
  };
};

export const compare = (left, right, alphabet) => ({
  left,
  right,
  alphabet,
  anagram: isAnagram(left, right, { alphabet }),
  serial: sameSerial(left, right, { alphabet }),
  value: Object.fromEntries(
    MODES.map((mode) => [mode, sameValue(left, right, { alphabet, mode })]),
  ),
  column: Object.fromEntries(
    MODES.map((mode) => [mode, sameColumnSum(left, right, { alphabet, mode })]),
  ),
});

const withMode = (alphabet, step) =>
  alphabet === "A" ? { ...step, mode: "decompose" } : step;

export const stepsFor = (text, alphabet) => {
  if (alphabet === "A") {
    return [
      { op: "alphabet", alphabet },
      { op: "tokenize", text },
      { op: "value", line: 1, mode: "*" },
      { op: "column", line: 1, mode: "*" },
      { op: "serial", line: 1 },
      { op: "value", line: 1, mode: "decompose" },
      { op: "reduce", line: 5 },
      { op: "cipher", line: 1, cipher: "atbash" },
      { op: "value", line: 7, mode: "decompose" },
      { op: "reduce", line: 8 },
    ];
  }

  return [
    { op: "alphabet", alphabet },
    { op: "tokenize", text },
    { op: "value", line: 1 },
    { op: "reduce", line: 2 },
    { op: "column", line: 1 },
    { op: "serial", line: 1 },
    { op: "cipher", line: 1, cipher: "atbash" },
    { op: "value", line: 6 },
    { op: "reduce", line: 7 },
  ];
};

export const compareSteps = (left, right, alphabet) => [
  { op: "alphabet", alphabet },
  { op: "tokenize", text: left },
  { op: "tokenize", text: right },
  { op: "anagram", left, right },
  withMode(alphabet, { op: "value", line: 1 }),
  withMode(alphabet, { op: "value", line: 2 }),
  { op: "same", by: "value", left: 4, right: 5 },
  withMode(alphabet, { op: "column", line: 1 }),
  withMode(alphabet, { op: "column", line: 2 }),
  { op: "same", by: "column", left: 7, right: 8 },
  { op: "serial", line: 1 },
  { op: "serial", line: 2 },
  { op: "same", by: "serial", left: 10, right: 11 },
];

export const derivation = (text, alphabet, format = "unicode") => {
  const spelled = letters(text, { alphabet });
  const steps =
    spelled.value === null
      ? [
          { op: "alphabet", alphabet },
          { op: "tokenize", text },
        ]
      : stepsFor(text, alphabet);
  return derive(steps, { format });
};

export const comparison = (left, right, alphabet, format = "unicode") =>
  derive(compareSteps(left, right, alphabet), { format });
