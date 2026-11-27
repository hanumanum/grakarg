# grakarg

Calculations on [tirjs](https://github.com/hanumanum/tirjs): Armenian letter values, digital roots, column sums, serial positions, atbash, and comparisons. Alphabets are Grabar (`G`, 36 letters) and Ashkharabar (`A`, 39 letters).

Requires Node 18 or newer.

```bash
npm install
npm test
npm start
npm run publish
```

Inputs for calculations and experiments live in `data/`. `npm start` runs every record in `data/samples.json`: ⟨Հայկ⟩ in Grabar, ⟨Հուր⟩ in Ashkharabar and Grabar, and the ⟨եւ⟩ ∼ ⟨եվ⟩ comparison.

## One text

```bash
npm start -- Հայկ
npm start -- Հուր --alphabet A
npm start -- Հայկ --format ascii
```

Grabar ⟨Հայկ⟩ is 431, which reduces to 8. Its column sum is 17 and its serial is 53. Atbash is ⟨ՅՔՀՆ⟩, which is 9770 and reduces to 5.

Ashkharabar ⟨Հուր⟩ has serial 82. Decompose is 12670, inherit is 12070, and strict is undefined because Ու has no single classic value.

## Two texts

```bash
npm start -- compare եւ եվ --alphabet A
npm start -- compare Հայկ Հայկ
```

The comparison reports whether the texts are anagrams and whether they share a value, a column sum, and a serial number.

## Blog

`npm run publish` writes the static blog into `experiments/`. The pages use the lab-notebook style in `assets/grakarg.css` and `components.html`. Entry metadata is `data/experiments.json`. Push the generated HTML to GitHub; nothing is rendered on a server.

The published log is [experiments/index.html](experiments/index.html): EXP-001 Հայկ in Grabar, EXP-002 Հուր in two alphabets, EXP-003 եւ and եվ.

## Programmatic use

```javascript
import { readFileSync } from "node:fs";
import { calculate, compare } from "./src/calculate.js";
import { calculation, comparisonOf, parseSamples, samplesPath } from "./src/utils/samples.js";

const samples = parseSamples(readFileSync(samplesPath, "utf8"));
const hayk = calculation(samples, "hayk");
const ewEv = comparisonOf(samples, "ew-ev");

calculate(hayk.text, hayk.alphabet).value.decompose.amount.value; // 431
compare(ewEv.left, ewEv.right, ewEv.alphabet).anagram.value; // true
```
