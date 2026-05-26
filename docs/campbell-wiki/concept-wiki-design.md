# Concept Wiki Design (Pillar 1)

**Status:** Active design spec. **Scope:** the Campbell textbook concept wiki under
`wiki/campbell-12e/`. **Consumers:** pillar 2 (question→chapter/concept mapping),
pillar 3 (per-question analysis), pillar 4 (authored questions), pillar 5 (web app).

## 1. Purpose

The concept wiki is BioBloom's textbook layer: original, source-grounded study pages
synthesized from the Campbell Biology 12e OCR output (`raw/campbell-12e/`). It is the
ground truth every later pillar cites. It is **not** a textbook clone — each page
records what a student must understand, the source page/figure that supports it, how
it is commonly misunderstood, and how USABO tends to test it.

Companion docs: build *process* —
[Concept Wiki Build Plan](campbell-concept-wiki-build-plan.md); umbrella —
[proposal.md](../proposal.md).

---

## 2. One Unified Page Type (no separate entity tree)

Every study unit is a single **concept page**, whether it describes a structure, a
process, or an idea, distinguished by a `type` field:

- `structure` — a physical thing (mitochondrion, xylem, sarcomere).
- `process` — a mechanism or pathway (sodium-potassium pump, glycolysis).
- `concept` — an idea or principle (surface-area-to-volume, water potential).

**Why not a separate `entities/` tree (general LLM-wiki style):** that model keeps one
flat, cross-chapter page per entity so a single `mitochondrion.md` accumulates the
whole book. It suits a reference base. BioBloom is **chapter-centric study + practice**,
so the unit is "a thing the student must understand in *this* chapter." A parallel
entity tree doubles maintenance and forces arbitrary calls ("is membrane transport an
entity or a concept?"). One page type with a `type` tag and a strong **Structure &
Function** section captures the structure/function value USABO tests, without a second
tree. Cross-chapter connections use `[[wikilinks]]` and the glossary index.

---

## 3. Organization (chapter-first)

```text
wiki/campbell-12e/
  index.md                            # book index: chapters table
  glossary.md                         # term -> concept-page id (cross-chapter glue)
  ch06-a-tour-of-the-cell/
    index.md                          # chapter overview + concept list
    concepts/<concept-id>.md          # one unified page per study unit
    figures/<figure-id>.md            # figure pages (only question-bearing figures)
    misconceptions.md                 # chapter-scoped misconception registry
```

Chapter dir name = `ch{NN}-<kebab-title>`; it pairs with the OCR chapter slug
(`ch06...`). The immutable source layer stays at `raw/campbell-12e/`; the wiki reads
it, never edits it.

---

## 4. Concept Page Schema (normative)

Frontmatter is a **contract**, not decoration: pillars 2–5 parse it. Fields are
**required** unless marked *(recommended)* or *(optional)*.

```yaml
---
id: endomembrane-system          # stable kebab-case slug == filename; canonical identifier
type: structure                  # enum: structure | process | concept
title: Endomembrane System       # human title
chapter: ch06                    # chapter slug
source_anchors: [book_page 104, book_page 105]   # >=1; every page must be source-grounded
figures: [page_0105_fig_1.png]   # cropped figures cited (optional)
usabo_relevance: high            # enum: high|medium|low. Pillar 1 = prior; pillar 2 overwrites from corpus evidence
related: [endomembrane-system, nucleus-and-ribosomes]   # concept ids (resolve to [[wikilinks]] in body)
learning_objectives:             # (recommended) assessment-aligned, action-verb; pillar 4 authors to these
  - Trace a secreted protein from rough ER to exocytosis, naming each modification.
  - Predict the effect of disrupting Golgi glycosylation on a glycoprotein.
prerequisites: [nucleus-and-ribosomes]   # (optional) concept ids assumed first
---
```

**Identity rule:** `id` is the canonical key (== filename without `.md`), stable across
edits. `related`/`prerequisites` reference `id`s; the body uses `[[id]]` wikilinks.
Renames require updating referrers (a future validator checks this).

### Required body sections (in order)

`## Core Idea` · `## Why It Matters` · `## Prerequisites` · `## Structure & Function`
(rich for `structure`; light/omitted for pure `concept`) · `## Mechanism / Process`
(for `process`) · `## Must-Know Facts` · `## Common Misconceptions` ·
`## Diagnostic Distractors` · `## Key Figures` · `## Source Anchors` ·
`## USABO Angles` · `## Related`.

Pages stay short enough to review in one sitting and specific enough to anchor a real
USABO question's explanation.

---

## 5. Citation & Evidence Standard

- Every substantive claim cites a Campbell page inline as `(ch6, book_page N)` (the
  printed book page, the `book_page` from the raw layer — not the PDF page).
- Figures cite both the formal number and the cropped asset:
  `Figure 6.15 (ch6, book_page 109): figures/page_0109_fig_1.png`.
- **No fabrication.** Use only content present in the source pages. If OCR is garbled
  or a detail is unclear, omit it and note the gap in `## Source Anchors`. Re-synthesize
  clean prose rather than copying OCR duplication.
- Numeric/structural facts (formulas, counts, diameters) must trace to a cited page;
  correct obvious OCR math errors against the standard form and note the correction.

---

## 6. Figure Pages

A figure earns its own page only when it can support question analysis (labeled
diagrams, pathways, experimental setups, data/graphs). Schema mirrors §4 with
`type: figure` and fields: source anchor, what it shows, **labels to know**, what it
helps distinguish, likely misconceptions, USABO task forms. Cite the cropped image
under `raw/campbell-12e/figures/`; do not copy images into `wiki/`.

---

## 7. Misconception Registry (per chapter)

`misconceptions.md` is the chapter's reusable wrong-answer source for pillar 3. Each
entry is addressable by a stable HTML anchor so concept pages and analyses can deep-link
it (`[[../misconceptions#golgi-polarity]]`).

```markdown
<a id="golgi-polarity"></a>
### Reversed Golgi polarity
<the error stated plainly>
**Correction:** <correct statement> (ch6, book_page 106) *Family: direction reversal.*
Affects: [[concepts/endomembrane-system]].
```

**Family** is a controlled vocabulary (reuse across chapters; extend deliberately):
`structure/function swap` · `direction reversal` · `energy-requirement swap` ·
`scale error` · `cause/consequence swap`.

---

## 8. Quality Rubric (page acceptance checklist)

A concept page is **done** when all hold:

1. Frontmatter has every required field; `id` == filename; `type`/`usabo_relevance`
   from the enums.
2. Every substantive claim has a `(ch6, book_page N)` citation; no uncited numbers.
3. `Structure & Function` (for `structure`) is specific enough that form→function is
   explicit.
4. `Common Misconceptions` link real `misconceptions.md` anchors; `Diagnostic Distractors`
   are concrete wrong-answer patterns (not vague).
5. ≥1 `learning_objective`, action-verb, answerable from the page.
6. `related`/`prerequisites`/`[[wikilinks]]` resolve to existing concept `id`s.
7. **Anchor test:** the page can ground a real USABO question's explanation. If not,
   it is too vague — tighten it.

A future `validate` step can mechanically check 1, 2 (presence), 6.

---

## 9. Pillar Interface Contract

What downstream pillars consume from a concept page (keep these stable):

- **Pillar 2 (mapping):** `id`, `chapter`, `title`, `learning_objectives` → match real
  USABO questions to concept `id`s; write the evidence back into `usabo_relevance` and
  a per-question `concepts: [ids]` tag.
- **Pillar 3 (analysis):** `Diagnostic Distractors` + misconception anchors + `Source
  Anchors` → build wrong-answer explanations grounded in the wiki.
- **Pillar 4 (authored Qs):** `learning_objectives` + `Must-Know Facts` + `USABO Angles`
  → write ~30 chapter questions aligned to objectives.
- **Pillar 5 (app):** frontmatter (`id`, `type`, `chapter`, `title`,
  `learning_objectives`) → index, navigation, per-objective progress tracking.

---

## 10. Build Sequence (pilot chapter first)

1. Pick a pilot chapter (Ch6, A Tour of the Cell — figure-rich, high-yield).
2. From the chapter's raw pages, draft the concept list (5–10) and show it before writing.
3. Write concept pages to the §4 schema; cite per §5.
4. Add figure pages only for question-bearing figures (§6).
5. Build the chapter `misconceptions.md` (§7) and link it from concept pages.
6. Update `glossary.md` and book `index.md`.
7. Run the §8 rubric on each page; fix any that fail the anchor test.

Do not summarize the whole book before proving one chapter supports pillars 2–4.

---

## 11. Success Criteria

A chapter's concept wiki is ready when a reviewer can open any concept page and quickly
answer: What must the student understand? Which Campbell page/figure supports it? What
is commonly misunderstood and which distractors diagnose it? How does USABO test it?
What objective does it train? — every claim traceable to a `book_page` anchor, and the
page able to anchor a real USABO question's explanation.
