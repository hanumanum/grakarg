import { calculate, comparison, derivation } from "./calculate.js";
import { calculation, comparisonOf } from "./utils/samples.js";

const OP_HREF = {
  "#": "/tirn/#value",
  "№": "/tirn/#serial",
  "#ₖ": "/tirn/#column",
  "σ:atbash": "/tirn/#ciphers",
};

const MODE_MARK = { decompose: "ᵈ", inherit: "ⁱ", strict: "ˢ" };

const escapeHtml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const slug = (id) => id.toLowerCase();

const unique = (items) => items.filter((item, index) => items.indexOf(item) === index);

const alphabetMark = (alphabet) => (alphabet === "G" ? "ᴳ" : "ᴬ");

const showAmount = (amount) =>
  amount.value === null ? `⊥(${amount.undefinedBy.join(", ")})` : String(amount.value);

const asExperiment = (item) => ({
  id: item.id,
  title: item.title,
  date: item.date,
  alphabets: [...item.alphabets],
  ops: [...item.ops],
  lead: item.lead,
  calculations: [...item.calculations],
  comparisons: [...item.comparisons],
});

export const parseExperiments = (json) => {
  const data = JSON.parse(json);
  return data.experiments.map(asExperiment);
};

const markValue = (body) => {
  const match = body.match(/(\d+)(?!.*\d)/);
  if (match === null || match.index === undefined) return body;
  const end = match.index + match[1].length;
  return `${body.slice(0, match.index)}<span class="g-val">${match[1]}</span>${body.slice(end)}`;
};

const markBody = (body) => {
  const withUndefined = body.replaceAll(
    /⊥\([^)]*\)/g,
    (token) => `<span class="g-bot">${token}</span>`,
  );
  return withUndefined.includes("{") ? withUndefined : markValue(withUndefined);
};

const markupLine = (line) => {
  const numbered = line.match(/^(\d+)\. (.*)$/);
  if (numbered === null) return escapeHtml(line);
  const [, number, rest] = numbered;
  const splitAt = rest.indexOf("    ");
  const body = splitAt === -1 ? rest : rest.slice(0, splitAt);
  const because = splitAt === -1 ? "" : rest.slice(splitAt + 4);
  const why = because === "" ? "" : `    <span class="g-why">${escapeHtml(because)}</span>`;
  return `${number}. ${markBody(escapeHtml(body))}${why}`;
};

const markupDerivation = (text) => text.split("\n").map(markupLine).join("\n");

const derivationBlock = (text) => `<pre class="g-derivation" aria-label="Derivation">${markupDerivation(text)}</pre>
<span class="g-derivation__caption">derive(steps, { format: "unicode" }) · tirjs 1.0.0</span>`;

const formulaOfCalculation = (item) => {
  const result = calculate(item.text, item.alphabet);
  const mark = alphabetMark(item.alphabet);
  if (item.alphabet === "A") {
    const modes = result.value;
    return `#*⟨${item.text}⟩${mark} = { ᵈ ${showAmount(modes.decompose.amount)} · ⁱ ${showAmount(modes.inherit.amount)} · ˢ ${showAmount(modes.strict.amount)} }`;
  }
  return `#⟨${item.text}⟩${mark} = ${result.value.decompose.amount.value}`;
};

const formula = (entry, samples) => {
  const first = entry.calculations[0];
  if (first !== undefined) return formulaOfCalculation(calculation(samples, first));
  const pair = comparisonOf(samples, entry.comparisons[0]);
  const amount = calculate(pair.left, pair.alphabet).value.decompose.amount.value;
  return `#ᵈ⟨${pair.left}⟩${alphabetMark(pair.alphabet)} = ${amount}`;
};

const header = (experimentsHref) => `<header class="g-header">
  <div class="g-container g-header__inner">
    <a class="g-brand" href="${experimentsHref}">
      <span class="g-brand__mark" aria-hidden="true">#ₖ</span>
      <span class="g-brand__name">Գրակարգ</span>
      <span class="g-brand__latin">/ grakarg</span>
    </a>
    <nav class="g-nav" aria-label="Main">
      <a href="/reports/">reports</a>
      <a href="${experimentsHref}" aria-current="page">experiments</a>
      <a href="/findings/">findings</a>
      <a href="/tirn/">tirn</a>
      <a href="/about/">about</a>
    </nav>
  </div>
</header>`;

const footer = () => `<footer class="g-footer">
  <div class="g-container g-footer__inner">
    <span>grakarg · armenian letter–number lab</span>
    <span>computed with <a href="https://www.npmjs.com/package/tirjs">tirjs</a></span>
  </div>
</footer>`;

const shell = ({ title, css, experimentsHref, body }) => `<!doctype html>
<html lang="hy">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} — Գրակարգ</title>
<link rel="stylesheet" href="${css}">
</head>
<body>
${header(experimentsHref)}
<main class="g-container g-main">
${body}
</main>
${footer()}
</body>
</html>
`;

const card = (entry, samples) => `<article class="g-card">
  <div class="g-meta"><span class="g-id g-id--experiment">${entry.id}</span></div>
  <h3 class="g-card__title"><a href="${slug(entry.id)}/">${escapeHtml(entry.title)}</a></h3>
  <p class="g-card__text" lang="en">${escapeHtml(entry.lead)}</p>
  <code class="g-card__formula">${escapeHtml(formula(entry, samples))}</code>
</article>`;

const ops = (list) =>
  `<ul class="g-ops" aria-label="Operations used">${list
    .map(
      (op) =>
        `<li><a class="g-op" href="${OP_HREF[op] ?? "/tirn/"}">${escapeHtml(op)}</a></li>`,
    )
    .join("")}</ul>`;

const tiles = (text, alphabet) => {
  const spelled = calculate(text, alphabet).letters;
  const items = spelled.value === null ? [] : spelled.value.flat();
  const lis = items.map((letter) => {
    const scored = calculate(letter, alphabet);
    const numeric = scored.value.decompose.amount.value;
    const place = scored.serial.value;
    const vals = numeric === null ? "⊥" : `# ${numeric} · № ${place}`;
    return `<li class="g-letter"><span class="g-letter__glyph">${escapeHtml(letter)}</span><span class="g-letter__vals">${escapeHtml(vals)}</span></li>`;
  });
  return `<ul class="g-letters" aria-label="Letters of ${escapeHtml(text)}">${lis.join("")}</ul>`;
};

const cell = (amount) =>
  amount.value === null ? `<span class="g-bottom">⊥</span>` : String(amount.value);

const tableRows = (item) => {
  const result = calculate(item.text, item.alphabet);
  const modes = item.alphabet === "A" ? ["decompose", "inherit", "strict"] : ["decompose"];
  return modes
    .map((mode) => {
      const label = item.alphabet === "A" ? `ᴬ ${MODE_MARK[mode]}` : "ᴳ";
      return `<tr><td>${escapeHtml(item.text)}</td><td class="g-mono">${label}</td><td class="g-num">${cell(result.value[mode].amount)}</td><td class="g-num">${cell(result.column[mode].amount)}</td><td class="g-num">${cell(result.serial)}</td></tr>`;
    })
    .join("");
};

const table = (entry, samples) => {
  if (entry.calculations.length === 0) return "";
  const rows = entry.calculations.map((id) => tableRows(calculation(samples, id))).join("");
  return `<div class="g-table-wrap"><table class="g-table">
<thead><tr><th scope="col">word</th><th scope="col">alphabet</th><th scope="col">#</th><th scope="col">#ₖ</th><th scope="col">№</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>`;
};

const undefinedNote = (entry, samples) => {
  const causes = unique(
    entry.calculations.flatMap((id) => {
      const item = calculation(samples, id);
      return item.alphabet === "A"
        ? calculate(item.text, item.alphabet).value.strict.amount.undefinedBy
        : [];
    }),
  );
  if (causes.length === 0) return "";
  return `<aside class="g-note g-note--undefined"><span class="g-note__label">⊥ undefined</span>Strict mode leaves ${causes.join(" ")} without a numeric value, so the sum is undefined.</aside>`;
};

const pagerLink = (entry, direction) => {
  if (entry === undefined) return "";
  const dir =
    direction === "next"
      ? `<span class="g-pager__dir">${entry.id} →</span>`
      : `<span class="g-pager__dir">← ${entry.id}</span>`;
  const className = direction === "next" ? ` class="g-pager__next"` : "";
  return `<a${className} href="../${slug(entry.id)}/">${dir}${escapeHtml(entry.title)}</a>`;
};

const renderEntry = (entry, samples, neighbours) => {
  const calculations = entry.calculations
    .map((id) => {
      const item = calculation(samples, id);
      return `<section>
<h2>${escapeHtml(item.text)}</h2>
${tiles(item.text, item.alphabet)}
${derivationBlock(derivation(item.text, item.alphabet, "unicode"))}
</section>`;
    })
    .join("\n");
  const comparisons = entry.comparisons
    .map((id) => {
      const pair = comparisonOf(samples, id);
      return derivationBlock(comparison(pair.left, pair.right, pair.alphabet, "unicode"));
    })
    .join("\n");
  const marks = entry.alphabets.map(alphabetMark).join(" ");
  return shell({
    title: entry.title,
    css: "../../assets/grakarg.css",
    experimentsHref: "../",
    body: `<article class="g-article">
  <header class="g-article__head">
    <div class="g-meta">
      <span class="g-id g-id--experiment">${entry.id}</span>
      <time datetime="${entry.date}">${entry.date}</time>
      <span>· alphabet ${marks}</span>
    </div>
    <h1>${escapeHtml(entry.title)}</h1>
    <p class="g-article__lead" lang="en">${escapeHtml(entry.lead)}</p>
    ${ops(entry.ops)}
  </header>
  <div class="g-prose" lang="en">
    ${calculations}
    ${table(entry, samples)}
    ${comparisons}
    ${undefinedNote(entry, samples)}
  </div>
  <nav class="g-pager" aria-label="More experiments">
    ${pagerLink(neighbours.previous, "previous")}
    ${pagerLink(neighbours.next, "next")}
  </nav>
</article>`,
  });
};

const renderIndex = (entries, samples) =>
  shell({
    title: "experiments",
    css: "../assets/grakarg.css",
    experimentsHref: "./",
    body: `<h1>experiments</h1>
<div class="g-grid">
${[...entries]
  .reverse()
  .map((entry) => card(entry, samples))
  .join("\n")}
</div>`,
  });

export const experimentPages = (entries, samples) =>
  Object.fromEntries([
    ["experiments/index.html", renderIndex(entries, samples)],
    ...entries.map((entry, index) => [
      `experiments/${slug(entry.id)}/index.html`,
      renderEntry(entry, samples, {
        previous: entries[index - 1],
        next: entries[index + 1],
      }),
    ]),
  ]);
