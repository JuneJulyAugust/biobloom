# USABO Open Exam Calibration Wiki

> **Note:** The calibration / original-question-generation framework this page was written for is **retired** (see [proposal.md](../../docs/proposal.md) §3). The USABO question corpus (`questions/`, `years/`, `subtopics/`) is kept; this hub doc is pending a rewrite for the new 5-pillar study system (question→chapter mapping + per-question analysis).

## Purpose

Durable knowledge layer that converts the 2003-2024 Open Exam Markdown corpus and the first-round consolidated analysis into a reviewable map of exam style, topic distribution, reasoning patterns, difficulty signals, and reusable archetypes.

The wiki is a **prioritization and calibration tool**, not a final answer key or full topic encyclopedia. This repository is private, so generated per-question records may include full official question text for local review. Public or shareable outputs must still use only paraphrased calibration notes and original generated questions.

Design source: [docs/usabo-calibration-wiki-design.md](../../docs/proposal.md). Companion designs: [Concept Wiki](../../docs/campbell-wiki/concept-wiki-design.md) and [Calibration + Concept Integration](../../docs/proposal.md). Project context: [proposal.md](../../docs/proposal.md).

## How To Read

Start with the question you want answered, then jump to the matching page family.

| Question | Where to look |
| --- | --- |
| What does an Open Exam question in subtopic X usually require? | `subtopics/` |
| Which year cluster best calibrates this style? | `stages/` and `years/` |
| What task forms raise difficulty? | `reasoning-patterns/` |
| What recurring template does this question instantiate? | `archetypes/` |
| Where is the full private record for a specific official question? | `questions/YYYY/QNN.md` |
| How should the student attack each item type? | `strategies/` |
| Which curated slice should I sample for practice generation? | `calibration-sets/` |
| What is the schema for a per-question record? | [schema.md](schema.md) |
| What process produced this content? | [methodology.md](methodology.md) |
| What known data-quality gaps remain? | [audit-queue.md](audit-queue.md) |

## Structure

```text
wiki/usabo-open-exam/
  index.md              this page
  methodology.md        how the wiki was built and how to extend it
  schema.md             per-question record schema and field vocabularies
  audit-queue.md        known data-quality gaps and open decisions
  stages/               Early, Middle, Late, Recent stage pages
  years/                per-year summaries (no full stems)
  questions/            private per-question full-text records
  subtopics/            one page per subtopic in the consolidated taxonomy
  reasoning-patterns/   reasoning and format tag pages
  archetypes/           reusable problem templates
  strategies/           solving protocols (time, item-type tactics)
  calibration-sets/     curated slices for practice generation
```

## Coverage Stance

The wiki covers **every subtopic** in the consolidated taxonomy, not just the highest-frequency ones. Top-12 sequencing is a build-order heuristic, not a coverage filter. Reasons:

- Lower-frequency subtopics still appear on the exam and still need calibration anchors when they do.
- Modern differentiators (lab methods, immunology, plant transport, development) under-rank by raw count yet over-index in Recent style; pruning by raw count distorts modern coverage.
- A reviewer should be able to look up any subtopic mentioned in `raw/usabo-open-exam/markdown/analysis/data/open_exam_subtopic_summary.csv` and find a page.

Priority and modern-share remain visible inside each subtopic page so reviewers can sequence work without the wiki silently dropping coverage.

## Corpus Snapshot

Source: `raw/usabo-open-exam/markdown/{2003..2024}` plus `raw/usabo-open-exam/markdown/analysis/`.

| Stage | Years | Questions | Tagged | Unclassified | Subtopic hits | Hits/Q |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Early | 2003-2008 | 285 | 259 | 26 | 427 | 1.50 |
| Middle | 2009-2013 | 250 | 223 | 27 | 358 | 1.43 |
| Late | 2014-2018 | 250 | 220 | 30 | 349 | 1.40 |
| Recent | 2019-2024 | 297 | 282 | 15 | 484 | 1.63 |

Caveats are repeated on every page that depends on them. The taxonomy is keyword-based and directional, not ground truth. 98 questions remain unclassified. 2003 answer key added from Markdown table. 2013 has a known answer-key gap at Q33. 2019 has 47 parsed questions despite source notes suggesting 50.

## Initial Build Status

Per [§13 of the design doc](../../docs/proposal.md), this is the **structure-first** milestone:

- [x] Top-level pages (`index`, `methodology`, `schema`, `audit-queue`).
- [x] Stage pages (Early, Middle, Late, Recent).
- [x] First-pass subtopic pages, one per subtopic in the consolidated taxonomy.
- [x] Reasoning/format scaffolds (split into `quantitative_data_interpretation`, `visual_spatial`, plus `cross_topic_integration`, `clinical_pathogen_narrative`, `distractor_taxonomy`).
- [x] Archetype scaffolds, one per archetype from §7 of the design doc plus `pathway_directionality_inverse`.
- [x] Year stub pages, 2003-2024.
- [x] Private per-question full-text pages generated under `questions/`.
- [x] Calibration-set scaffolds.
- [x] Strategies/solving-protocols page.
- [ ] **Calibration anchors are unpopulated.** Every subtopic, archetype, and reasoning page lists `_pending review_` rows. The wiki has structural readiness only; it does not yet have anchored calibration content. Promotion from "scaffold built" to "calibration anchored" is the next milestone.
- [ ] Reviewed gold-stratified sample populated with calibration anchors.
- [ ] Per-question records validated against `schema.md` (including the five-axis difficulty vector).
- [ ] Source anchor links wired in (depends on Concept Wiki and on whether Alberts/Vander/Raven get their own concept pages).
- [ ] Migration from legacy `data_figure_table` reasoning tag to split `quantitative_data_interpretation` and `visual_spatial` tags.

The next milestone is a small reviewed `calibration-sets/gold-stratified-sample.md` that proves the schema works before scaling per-question curation.
