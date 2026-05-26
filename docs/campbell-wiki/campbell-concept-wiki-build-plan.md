# Campbell Concept Wiki — Stage 2 Build Plan

This is the consolidated, working build plan for turning the Campbell Biology 12e
OCR raw layer into a source-grounded concept wiki. It ties the new OCR raw layer
(Stage 1) to BioBloom's existing wiki designs:

- [Concept Wiki Design](concept-wiki-design.md) — the concept-page template.
- [USABO Calibration Wiki Design](../calibration/usabo-calibration-wiki-design.md) — exam-style layer.
- [Calibration + Concept Wiki Design](../calibration/calibration-concept-wiki-design.md) — integration layer.
- [Campbell OCR Pipeline Design](../superpowers/specs/2026-05-25-campbell-ocr-pipeline-design.md) — Stage 1 spec (§10 defines this doc).

It adapts the ingest/query/lint process and multi-chapter knowledge-organization
rules from the Mac-M5 DeepSeek-OCR pipeline's `building-the-wiki.md`.

---

## 1. Purpose and the two-stage model

The work is deliberately split into two stages.

- **Stage 1 (code, already built):** the `campbell-ocr` pipeline converts the
  Campbell PDF into a per-page Markdown raw layer plus cropped figures, organized
  by chapter and resumable across a multi-hour run. This is the immutable source
  evidence layer. It is *not* the study wiki.
- **Stage 2 (LLM-agent process, this document):** an agent reads the raw layer and
  writes/maintains the concept wiki. Following Karpathy's
  [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
  pattern — *the editor is the IDE, the LLM is the programmer, the wiki is the
  codebase* — **there is intentionally no script for Stage 2**. A script cannot
  synthesize, cross-reference, flag contradictions, or keep pages consistent as
  sources grow; an agent can. The wiki is generated and maintained by prompting an
  agent, not by running code.

---

## 2. The raw → wiki flow and directory contract

```text
Campbell PDF
  -> Stage 1 (campbell-ocr): per-page Markdown + cropped figures + scaffold
  -> raw/campbell-12e/        (immutable, read-only)
  -> Stage 2 (LLM agent):     synthesized concept wiki
  -> wiki/campbell-12e/       (agent-owned)
```

### Raw layer (immutable, read-only) — `raw/campbell-12e/`

Stage 1 output. The agent reads it and **never edits it**. Actual produced layout:

```text
raw/campbell-12e/
  source/                 # original PDFs + table of contents (input)
  chapter_map.json        # PDF outline -> chapter ranges (authoritative)
  raw_ocr/
    page_0051.txt         # raw model grounding output, immutable
  pages/
    ch01_evolution_the_themes.../page_0051.md   # clean per-page Markdown
  figures/
    page_0051_fig_1.png   # flat, globally unique by PDF page
  index.md                # catalog; read first to find relevant pages
  log.md                  # chronological build log
  CLAUDE.md               # Stage 2 schema the ingest agent auto-loads
```

Page key = 1-based PDF page number, zero-padded to four digits. Each page has YAML
frontmatter (`source`, `pdf_page`, `chapter`, `chapter_slug`, `title`,
`figure_count`, `figures[]`, `headings[]`) and caption-linked figures
(`**Figure N.N** — <caption / overlay labels>` before each image link), so the
agent can locate, group, and use content without re-OCR.

### Wiki layer (synthesized, agent-owned) — `wiki/campbell-12e/`

Sits beside the existing `wiki/usabo-open-exam/`. **Rule: only synthesized wiki
files live under `wiki/`.** Layout:

```text
wiki/campbell-12e/
  overview.md             # synthesis of the whole book / pilot
  index.md                # wiki catalog (read first when querying)
  concepts/               # FLAT, shared across chapters (knowledge)
    surface-area-to-volume.md
    facilitated-diffusion.md
  entities/               # FLAT, shared across chapters (knowledge)
    mitochondrion.md
    plasma-membrane.md
  figures/                # figure pages with question-generation value
    figure-6-7-surface-area-volume.md
  misconceptions.md       # reusable misconception/distractor notes
  usabo-links.md          # likely calibration connections per concept
  chapters/               # per-chapter navigation overviews (reading)
    ch01_evolution_the_themes.md
    ch06_a_tour_of_the_cell.md
```

Source citations inside wiki pages use the form `(ch6, page 142)`.

### Knowledge-organization rule (from `building-the-wiki.md`)

**Chapters organize *reading*; concepts/entities organize *knowledge*.**

- Do **not** split entity or concept pages per chapter. One `mitochondrion.md`
  accumulates everything the book says about it — structure from ch6, respiration
  from ch9 — into a single compounding, cross-linked page. Per-chapter entity
  pages would fragment knowledge and defeat the purpose.
- Each `chapters/<chapter-slug>.md` synthesizes one chapter for navigation and
  links into the shared `concepts/` and `entities/` pages with `[[wikilinks]]`.
- Every concept/entity claim cites which chapter and page contributed it.

This differs from the older `concept-wiki-design.md` §3 layout (which nested
`concepts/` and `figures/` under each chapter). The flat-shared model is the
authoritative organization for the OCR raw layer; the chapter slugs match the
Stage 1 `pages/<chapter-slug>/` directories.

---

## 3. Concept-page template (from `concept-wiki-design.md` §5)

Each concept page is short enough to review and specific enough to generate
questions from. Required sections:

- **core idea** — one-paragraph statement of the concept.
- **why it matters** — relevance to biology understanding and USABO.
- **prerequisite concepts** — `[[wikilinks]]` to concepts a student needs first.
- **mechanism / process model** — the derived rule (formula, scaling law, pathway,
  state model) the concept rests on.
- **must-know facts** — the discrete recallable facts.
- **common misconceptions** — links into `misconceptions.md`.
- **diagnostic distractors** — wrong-answer patterns that reveal each misconception.
- **important figures** — links to `figures/*.md` and raw `figures/*.png`.
- **source anchors** — `(chN, page NNN)` citations into `raw/campbell-12e/pages/`.
- **USABO-style angles** — task forms this concept can support (see `usabo-links.md`).
- **related concept pages** — `[[wikilinks]]` to sibling concepts.

### Example concept-page skeleton

```markdown
---
type: concept
title: Surface Area to Volume Constraints
source_pages: [ch06_a_tour_of_the_cell/page_0152]
figures: [figure-6-7-surface-area-volume]
---

# Surface Area to Volume Constraints

## Core Idea
As a cell grows, volume increases faster than surface area, making exchange
across the [[plasma-membrane]] limiting unless shape, folding, or specialization
compensates. (ch6, page 152)

## Why It Matters
Explains organelle compartmentalization, microvilli, and cell-size limits;
a recurring USABO scaling-and-transport theme.

## Prerequisite Concepts
- [[diffusion-and-concentration-gradients]]
- [[plasma-membrane]]

## Mechanism Model
- Surface area scales with length squared; volume with length cubed.
- Exchange capacity tracks membrane area and transport rate.
- Metabolic demand often tracks volume. (ch6, page 152)

## Must-Know Facts
- A 10x linear increase => 100x surface area, 1000x volume.
- Microvilli increase surface area without proportionally increasing volume.

## Common Misconceptions
- [[misconceptions#scale-error]] larger cells exchange faster.
- Surface area and volume increase at the same rate.

## Diagnostic Distractors
- reverses surface-area vs volume scaling
- treats diffusion distance and membrane area as one variable

## Important Figures
- [[figures/figure-6-7-surface-area-volume]]

## Source Anchors
- (ch6, page 152)

## USABO-Style Angles
- quantitative scaling calculation; mechanism perturbation. See [[usabo-links]].

## Related Concept Pages
- [[facilitated-diffusion]] · [[active-transport]]
```

---

## 4. Figure pages and misconception/distractor notes

### Figure pages (`concept-wiki-design.md` §6)

Figures become first-class wiki objects only when they can support question
generation (cell-structure diagrams, micrographs, pathway/process models,
experimental setups, data tables, interpretable graphs). Each figure page records:

- source anchor (`(chN, page NNN)` + the raw `figures/page_NNNN_fig_K.png` path)
- figure purpose
- labels / visual elements to know
- what the figure helps distinguish
- likely misconceptions
- possible USABO task forms
- whether it can inspire original schematic variants

Do not copy figures into public-facing docs; use the local PNG path as a private
source anchor.

### Misconception / distractor notes (`concept-wiki-design.md` §7)

`misconceptions.md` holds reusable misconceptions because they drive wrong-answer
explanations across many concepts. Recurring families:

- energy-requirement swap (passive transport described as ATP-dependent)
- direction reversal (flow from low to high concentration without a pump)
- structure/function swap (organelle function assigned to the wrong compartment)
- scale error (molecule / organelle / cell / tissue / organism levels confused)
- cause/consequence swap (phenotype described as the cause of the mechanism)

Each misconception maps to diagnostic distractors, repair explanations, concept
review cards, and targeted follow-up questions.

---

## 5. Ingest / query / lint prompts (adapted for BioBloom)

These adapt `building-the-wiki.md`'s prompts to point at the BioBloom raw layer
(`raw/campbell-12e/pages/`) as the source and `wiki/campbell-12e/` as the target,
and to populate the concept-page template fields from §3.

### Ingest prompt

```
Read raw/campbell-12e/CLAUDE.md and index.md, then ingest pages in
raw/campbell-12e/pages/ into wiki/campbell-12e/.
For each major entity (organelle, structure, molecule, technique) create or
update wiki/campbell-12e/entities/<name>.md. For each concept create or update
wiki/campbell-12e/concepts/<name>.md using the BioBloom concept-page template:
core idea, why it matters, prerequisite concepts, mechanism/process model,
must-know facts, common misconceptions, diagnostic distractors, important
figures, source anchors, USABO-style angles, related concept pages.
Use YAML frontmatter (type, title, source_pages, figures) and link related
pages with [[wikilinks]]. Cite sources inline as (chN, page NNN).
Add reusable misconceptions to wiki/campbell-12e/misconceptions.md and likely
calibration connections to wiki/campbell-12e/usabo-links.md.
Also update the relevant wiki/campbell-12e/chapters/<chapter-slug>.md navigation
overview. Write wiki/campbell-12e/overview.md, then update index.md with a Wiki
section and append an entry to raw/campbell-12e/log.md.
Do not edit anything under raw/campbell-12e/pages/, raw_ocr/, or figures/.
```

**Batch-ingest note.** Do not ingest a whole chapter blind. Work a few pages at a
time and stay involved:

```
Ingest pages 0142-0153 only. First show the list of wiki pages you'll
create/update and a one-line summary of each. Then write them.
```

**Reading figures.** Caption blocks usually give enough text context. When they do
not:

```
Open the referenced raw/campbell-12e/figures/*.png with your image tools to
confirm labels and structure, then write what you learn into the figure page.
```

### Query prompt

```
Using only the wiki/campbell-12e/ pages (read index.md first), answer: <question>.
Cite chapter and page as (chN, page NNN). If the answer is durable, save it as a
new wiki/campbell-12e/ page and link it with [[wikilinks]].
```

### Lint / maintain prompt

```
Health-check wiki/campbell-12e/: list contradictions between pages, stale claims,
orphan pages with no inbound links, concepts mentioned but lacking a page,
missing cross-references, and concept pages missing required template sections
(mechanism, misconceptions, distractors, source anchors, USABO angles).
Check for broken [[wikilinks]]. Propose fixes, then apply the ones I approve.
```

**OCR-artifact note.** The local model occasionally duplicates a sentence or
garbles a multi-column merge. Re-synthesize clean prose in the wiki (the wiki layer
naturally corrects these) and note any source issue in `log.md`. The raw `pages/`
stay as-is — they are the immutable record.

---

## 6. Calibration integration

Once concept pages exist, map them to USABO calibration archetypes and reasoning
patterns using [Calibration + Concept Wiki Design](../calibration/calibration-concept-wiki-design.md).
That layer builds concept-pattern maps and reviewed blueprints:

```text
Campbell concept + USABO subtopic + reasoning pattern + archetype
  + distractor family + difficulty knobs
  -> reviewed question blueprint
```

Record likely connections per concept in `wiki/campbell-12e/usabo-links.md`, then
promote them into concept-pattern maps and blueprints under the integration layer.
The unit of work is a reviewed blueprint, not a generated question. The archetype
and reasoning-tag vocabulary lives in
[USABO Calibration Wiki Design](../calibration/usabo-calibration-wiki-design.md) §6–§7.

---

## 7. Build sequence

Pilot **Chapters 1–2 first** (they validate the Stage 1 front-matter offset and
chapter-boundary handling), then expand. This echoes `concept-wiki-design.md` §9,
updated for the OCR raw layer.

1. Confirm Stage 1 output exists for the pilot: `raw/campbell-12e/pages/ch01_*/`
   and `ch02_*/`, with `index.md`, `chapter_map.json`, and `CLAUDE.md` present.
2. Create source anchors by reading the pilot pages; note which pages and figures
   carry question value (no copying — original summaries only).
3. Create 5–10 concept pages in `wiki/campbell-12e/concepts/` (and any entities),
   flat and shared, each filling the §3 template and citing `(chN, page NNN)`.
4. Create figure pages in `wiki/campbell-12e/figures/` only for figures with
   question-generation value (§4).
5. Add reusable misconception notes to `misconceptions.md`, linked from concept
   pages.
6. Add `usabo-links.md` recording likely calibration connections per concept.
7. Use [Calibration + Concept Wiki Design](../calibration/calibration-concept-wiki-design.md) to
   map pilot concepts to calibration archetypes and draft a first blueprint.

Do not summarize an entire chapter before testing whether the concept pages can
support blueprints and reviewed MCQs. "Page exists" is not "calibration anchored";
promotion to anchored content is a separate milestone.

---

## Success criteria

A reviewer can open a concept page and quickly answer: what must the student
understand, which source pages support it, which figure or model matters, what
misconceptions are likely, what distractors diagnose them, which USABO calibration
patterns can test it, and what original blueprint it could ground.
