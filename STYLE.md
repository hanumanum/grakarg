# Grakarg — Style Guide

Visual direction: **Lab notebook**. Grakarg (Գրակարգ) is a research log of Armenian letter–number experiments. The design should read like a working notebook: grid paper, black ink, labelled entries, calculations shown in full.

Files:
- `assets/grakarg.css` — tokens and every component. One file, no build step.
- `components.html` — the component library: each component rendered, with markup to copy.
- `.cursor/rules/grakarg-style.mdc` — the rule Cursor follows when writing pages.

---

## 1. Principles

1. **The calculation is the image.** No photos, illustrations or decorative graphics. The visual centre of an entry is its derivation, letter tiles or value table.
2. **Colour means something.** Only four colours carry meaning: experiment blue, finding green, report ink, ⊥ red. Everything else is black on white.
3. **Every number is reproducible.** Values shown on the site come from `tirjs`, never typed by hand. A derivation states its alphabet, mode and lexicon, as TirN requires.
4. **Show every option.** Following TirN's principle 2, when a value depends on an interpretive choice (mode, alphabet, reduction), show all of them (`#*`, comparison tables) rather than picking one.
5. **Static and plain.** Static HTML and one stylesheet. No JavaScript is needed to read anything.

---

## 2. Colour

| Token | Hex | Use |
|---|---|---|
| `--g-ink` | `#111418` | Text, borders, header, derivation background, REP badge |
| `--g-ink-2` | `#2A303A` | Body copy |
| `--g-muted` | `#4A5361` | Meta, dates, captions, formula lines |
| `--g-paper` | `#FFFFFF` | Cards and page ground |
| `--g-grid` | `#EEF1F6` | Notebook grid (24 px), inline TirN background |
| `--g-experiment` | `#1F4FD1` | EXP badges, links, focus ring |
| `--g-finding` | `#0F7A4A` | FIND badges |
| `--g-report` | `#111418` | REP badges |
| `--g-undefined` | `#B3261E` | ⊥ only, never for decoration or errors in general |

Rules:
- Never introduce a new colour. If something needs emphasis, use weight (600/800) or a border.
- No gradients, shadows or rounded corners. Borders are `1.5px` solid ink; chips use `1px`.
- All text meets 4.5:1 contrast. `--g-muted` on white is 7.9:1.

---

## 3. Typography

| Role | Font | Size / weight |
|---|---|---|
| Headings, body (Armenian + Latin) | Noto Sans Armenian | h1 38/800 · h2 28/800 · h3 21/600 · body 16–18/400 |
| IDs, meta, nav, chips, formulas, derivations | JetBrains Mono | 12–15/400–600 |

Rules:
- **Mono = machine.** Anything computed, any identifier, any TirN expression is mono. Human prose is sans.
- Navigation and section labels are lower case mono (`reports`, `// log`).
- Article body is 18 px, line-height 1.7, max width 720 px.
- TirN symbols (⟨⟩, ᴳ, ᴬ, ₖ, ₁, ⊥, σ, №) render in JetBrains Mono. Never replace them with ASCII on the public site; ASCII form is for code only.

---

## 4. Layout

- Container: max 1120 px, 32 px gutters (20 px under 600 px).
- Grid: `.g-grid` — `repeat(auto-fit, minmax(320px, 1fr))`, gap 32 px. Gives 1–3 columns without breakpoints.
- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 80. Vertical rhythm follows the 24 px notebook grid.
- Every page: header → main → footer. One `<h1>` per page.

### Page types

| Page | Contents |
|---|---|
| Home | Featured entry (latest experiment) → `// log` → card grid of recent entries, all kinds |
| Kind list (`/experiments/`, `/findings/`, `/reports/`) | `<h1>` = kind → card grid, newest first |
| Entry | Meta row → h1 → lead → operator chips → prose with derivations, tiles, tables, notes → prev/next |
| TirN | The notation spec, rendered with the same components; anchors per operator (`#value`, `#serial`, `#column`, `#ciphers` …) |
| About | Prose only |

---

## 5. Content model

### Entry kinds

| Kind | Prefix | Colour | What it is |
|---|---|---|---|
| Experiment | `EXP` | blue | A question tested with tirjs; shows method and all results |
| Finding | `FIND` | green | One stated result, short; links to the experiment(s) it came from |
| Report | `REP` | ink | A longer survey or synthesis (history, sources, comparisons) |

### IDs
- Format: `PREFIX-NNN`, three digits, e.g. `EXP-007`.
- Numbered per kind, in order of publication. Never reused, never renumbered.
- URL: `/<kind-plural>/<prefix-lowercase>-<nnn>/`, e.g. `/experiments/exp-007/`.

### Required front matter per entry
- `id`, `kind`, `title`, `date` (ISO), `alphabets` (`G`, `A` or both), `ops` (TirN operators used), `lead` (one sentence).
- Optional: `related` (IDs), `lexicon` (name, if `↓` is used), `tirjs` (version used).

---

## 6. Components

All in `assets/grakarg.css`; see `components.html`.

| # | Component | Class | Use |
|---|---|---|---|
| 4.1 | Site header | `.g-header`, `.g-brand`, `.g-nav` | Every page. Current section: `aria-current="page"` |
| 4.2 | Site footer | `.g-footer` | Every page |
| 4.3 | Entry ID badge | `.g-id .g-id--experiment/finding/report` | Wherever an entry is named |
| 4.4 | Meta row | `.g-meta` | Badge + `<time>` + alphabets |
| 4.5 | Operator chips | `.g-ops` > `.g-op` | Operators an entry uses; links to TirN anchors on entry pages |
| 4.6 | Log card | `.g-card` | Entry in a list. Badge, title, one sentence, one formula line |
| 4.7 | Featured entry | `.g-feature` | Home page only, one |
| 4.8 | Section label | `.g-label` | Mono label with `// ` prefix |
| 4.9 | Derivation block | `pre.g-derivation` | Numbered TirN lines from `tirjs.derive()`. `.g-val` result, `.g-why` justification, `.g-bot` ⊥ |
| 4.10 | Inline TirN | `.g-tirn`, `.g-bottom` | TirN expressions inside prose |
| 4.11 | Letter tiles | `.g-letters` > `.g-letter` | A word spelled out with `#` and `№` per letter |
| 4.12 | Value table | `.g-table-wrap` > `.g-table` | Comparisons; numbers in `td.g-num` |
| 4.13 | Note | `.g-note`, `--open`, `--undefined` | Assumption, open question, ⊥ explanation |
| 4.14 | Article | `.g-article`, `.g-prose` | Entry page body |
| 4.15 | Prev / next | `.g-pager` | End of entry, same kind |

---

## 7. Writing

- **Titles** state the object, not a teaser: "Հուր in two alphabets", "The last letter is 666".
- **Lead**: one sentence saying what was tested or found.
- **Language**: English prose; Armenian words in Armenian script, never transliterated in place of the script. Transliteration may follow in parentheses on first use.
- **Numbers**: no thousands separators in values (`12670`), to match tirjs output.
- **Findings** state the result first, then the evidence, then the link to the experiment.
- **No claims of meaning.** Report values and coincidences; interpretation is the reader's (TirN principle 2). Phrases like "proves", "reveals the hidden" are not used.
- Formula lines on cards show the result, not the method: `T(36) = 666`, not "computed with the triangular formula".

---

## 8. Accessibility

- Real `<a>`, `<button>`, `<nav>`, `<time>`, `<table>` with `<th scope>`.
- Derivations: `<pre aria-label="Derivation">`. Letter tiles: `<ul aria-label="Letters of … in Grabar">`.
- Focus ring: 2 px experiment blue, never removed.
- Touch targets ≥ 44 px (nav links have vertical padding for this).
- Colour is never the only signal: badges always carry the text prefix (EXP/FIND/REP); ⊥ always shows the symbol.
- `lang="hy"` on `<html>`; English passages may carry `lang="en"`.

---

## 9. Published pages

The blog root is `experiments/`. Pages are static HTML generated locally, then pushed to GitHub. There is no application server.

```bash
npm run publish
```

That writes `experiments/index.html` and `experiments/exp-NNN/index.html`. The stylesheet those pages use is `assets/grakarg.css`. Entry metadata lives in `data/experiments.json`; the numbers in the HTML come from tirjs at publish time.
