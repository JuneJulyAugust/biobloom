# Concept Wiki Design (Pillar 1)

## 1. Purpose

The concept wiki is BioBloom's textbook layer: original, source-grounded study
pages synthesized from the Campbell Biology 12e OCR output. It is the ground truth
that every later pillar cites — question→chapter mapping, per-question analysis,
and authored questions all link back to these pages.

It is **not** a textbook clone. Each page records what a student must understand,
which source page/figure supports it, how it is commonly misunderstood, and how
USABO tends to test it.

Companion docs: the build *process* is
[Concept Wiki Build Plan](campbell-concept-wiki-build-plan.md); the project umbrella
is [proposal.md](../proposal.md).

---

## 2. One Unified Page Type (no separate entity tree)

Every study unit is a single **concept page**, regardless of whether it describes a
structure, a process, or an abstract idea. A `type` field distinguishes them:

- `structure` — a physical thing (mitochondrion, xylem, sarcomere).
- `process` — a mechanism or pathway (the sodium-potassium pump, glycolysis).
- `concept` — an idea or principle (surface-area-to-volume, water potential).

**Why not a separate `entities/` tree (as in general LLM-wiki setups):** that model
keeps one flat, cross-chapter page per entity so a single `mitochondrion.md`
accumulates everything the whole book says. It suits a reference knowledge base.
BioBloom is **chapter-centric study + practice**, so the useful unit is "a thing
Cindy must understand in *this* chapter." A parallel entity tree would double
maintenance and force arbitrary classification calls ("is membrane transport an
entity or a concept?"). One page type with a `type` tag and a strong **Structure &
Function** section captures all the structure/function value USABO tests, without
the second tree. Cross-chapter connections are handled by `[[wikilinks]]` and a
glossary index rather than by physically merging pages.

---

## 3. Location & Organization (chapter-first)

Synthesized pages live under `wiki/` (only wiki files go under `wiki/`):

```text
wiki/campbell-12e/
  index.md                       # book-level index
  glossary.md                    # term -> concept-page index (cross-chapter glue)
  ch06-a-tour-of-the-cell/
    index.md                     # chapter overview + concept list
    concepts/
      mitochondrion.md           # type: structure
      endomembrane-system.md     # type: structure
      surface-area-to-volume.md  # type: concept
    figures/
      figure-6-8-eukaryotic-cells.md
    misconceptions.md            # chapter-scoped reusable misconception notes
```

Chapters organize *reading and practice*; concept pages are the knowledge units.
Chapter slugs match the OCR chapter slugs (`ch06...`) for easy cross-reference.

The immutable source layer stays at `raw/campbell-12e/` (per-page Markdown keyed by
**book page**, cropped figures, raw OCR). The wiki reads it, never edits it.

---

## 4. Concept Page Template

```markdown
---
type: structure            # structure | process | concept
title: Mitochondrion
chapter: ch06
source_anchors: [book_page 110, book_page 111]
figures: [page_0110_fig_2.png]
usabo_relevance: high      # high | medium | low (how often USABO tests it)
related: [[endomembrane-system]], [[cellular-respiration]]
---

## Core Idea
One or two sentences a student must walk away with.

## Why It Matters
Where this sits in the bigger picture; what it unlocks.

## Prerequisites
Concepts to understand first ([[wikilinks]]).

## Structure & Function
For `structure` pages, the key part of the value: parts, what each does, how form
fits function. (Light or omitted for pure `concept` pages.)

## Mechanism / Process
For `process` pages: the step-by-step model, inputs/outputs, regulation.

## Must-Know Facts
The handful of facts worth memorizing.

## Common Misconceptions
What students get wrong, and the correction.

## Diagnostic Distractors
Wrong-answer patterns that reveal each misconception (feeds question analysis).

## Key Figures
Figures that carry question value, with what to notice (cite `figures/...`).

## Source Anchors
Campbell book-page citations: `(ch6, book_page 110)`.

## USABO Angles
How USABO tends to test this (task forms, common traps).

## Related
[[wikilinks]] to neighboring concept pages.
```

Pages should be short enough to review in one sitting and specific enough to anchor
a question explanation.

---

## 5. Figures

A figure becomes its own page only when it can support question analysis (labeled
diagrams, pathways, experimental setups, data/graphs). Figure pages record: source
anchor, what the figure shows, labels to know, what it helps distinguish, likely
misconceptions, and USABO task forms. Use the cropped images under
`raw/campbell-12e/figures/` as private source anchors; do not duplicate them into
`wiki/`.

---

## 6. Misconceptions & Distractors

Misconceptions are reusable across concepts and drive wrong-answer explanations in
pillar 3. Record them per chapter (`misconceptions.md`) and link each to the
concept pages it affects. Common families: energy-requirement swap, direction
reversal, structure/function swap, scale error (molecule/organelle/cell/tissue),
cause/consequence swap.

---

## 7. Build Sequence (pilot chapter first)

1. Pick one pilot chapter (Chapter 6, A Tour of the Cell, is a good first: it is
   figure-rich and high-yield).
2. Create `wiki/campbell-12e/ch06.../index.md` from the chapter's raw pages.
3. Write 5–10 concept pages covering the chapter's core units.
4. Add figure pages only for figures with question value.
5. Add the chapter's misconception notes.
6. Update `glossary.md` and the book `index.md`.
7. Validate: can each concept page anchor a real USABO question's explanation? If
   not, the page is too vague — tighten it.

Do not summarize the whole book before proving one chapter supports pillars 2–4.

---

## 8. Success Criteria

A chapter's concept wiki is ready when a reviewer can open a concept page and
quickly answer: What must the student understand? Which Campbell page/figure
supports it? What is commonly misunderstood? What distractors diagnose that? How
does USABO test it? — with every claim traceable to a `book_page` anchor.
