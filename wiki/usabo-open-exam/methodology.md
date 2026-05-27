# Methodology

> **Note:** The calibration / original-question-generation framework this page was written for is **retired** (see [proposal.md](../../docs/proposal.md) §3). The USABO question corpus (`questions/`, `years/`, `subtopics/`) is kept; this hub doc is pending a rewrite for the new 5-pillar study system (question→chapter mapping + per-question analysis).

How this wiki was built, how to extend it, and what to verify before treating any entry as authoritative.

## Inputs

Primary source material in `raw/usabo-open-exam/markdown/`:

- `{2003..2024}/`: converted Open Exam Markdown, year-specific answer keys, and extracted images.
- `analysis/open_exam_consolidated_subtopic_analysis.md`: prioritization memo. The wiki's stage tables, subtopic ranks, and reasoning-tag rates come from here.
- `analysis/open_exam_analysis_claude.md`: mechanism-oriented practitioner reading.
- `analysis/open_exam_analysis_chatgpt.md`: question-structure and trend reading.
- `analysis/open_exam_analysis_gemini.md`: broad pattern summary.
- `analysis/data/`:
  - `open_exam_subtopic_summary.csv`
  - `open_exam_subtopic_question_tags.jsonl`
  - `open_exam_reasoning_by_topic.csv`
  - `open_exam_reasoning_tag_cooccurrence.csv`
  - `open_exam_stage_summary.csv`
  - `open_exam_year_pillar_counts.csv`
  - `open_exam_unclassified_questions.csv`
  - `open_exam_consolidated_subtopic_analysis_data.json`

## Confidence Tiers

Every claim in the wiki maps to one of three tiers. Pages should make the tier obvious, either inline or via the per-question `manual_status` field.

| Tier | Meaning | Use it for |
| --- | --- | --- |
| Directional | Auto-derived from keyword tagging or stage aggregates. | Sequencing modules, ranking subtopics. |
| Reviewed | Hand-checked by at least one reviewer against the raw Markdown. | Calibration anchors, archetype assignments. |
| Validated | Two independent reviewers agree on subtopic, reasoning tags, difficulty band, archetype. | Question-blueprint generation. |

The first-pass content here is **directional** unless explicitly marked.

## Authoring Rules

1. Write Markdown-first. Tables and short prose, not generated artifacts.
2. For private local review, use generated full-text records in `questions/YYYY/QNN.md`. For aggregate pages and any shareable output, reference official questions only as `YYYY-QNN` and use paraphrased notes.
3. Every claim that depends on counts or shares should cite the analysis source so it can be re-checked when the data is regenerated.
4. Spell terms out the first time on each page; allow short forms only when they are external standards (PCR, BLAST, ATP, etc.).
5. Keep stage/subtopic/reasoning vocabularies aligned with [schema.md](schema.md). Add a new value only after updating the schema.
6. When a page references a source-anchor that does not yet exist (Campbell, Alberts, Vander, Raven, or other), write the link target with `pending` status rather than inventing a path.
7. Source coverage. Campbell is the baseline pillar but is insufficient for the modern Open Exam. Cell/molecular method depth → Alberts (*Molecular Biology of the Cell*); animal-physiology depth → *Vander's Human Physiology*; plant depth → *Raven Biology of Plants*. Per-question records expose `source_anchors` with one slot per textbook; do not collapse all sources into Campbell.

## Workflow For A New Calibration Anchor

1. Open the source year file (`raw/usabo-open-exam/markdown/{year}/{year}_OpenExam.md`) and locate the question.
2. Confirm the answer key against `raw/usabo-open-exam/markdown/{year}/{year}_answer_key.json` (or `answer_key.json` for 2019-2024).
3. Tag subtopic, reasoning tags, format tags, situational tags, archetype, difficulty band, and the five-axis difficulty vector (R/C/D/E/I) per [schema.md](schema.md). Score the vector explicitly; the band is derived from it.
4. Add a row to the relevant subtopic, archetype, and year pages using the `YYYY-QNN` reference.
5. Write a short, paraphrased calibration note for aggregate pages. Full stems may remain in private per-question records only.
6. Set `manual_status: reviewed`. Promote to `validated` only after a second reviewer agrees.

For the three-model review workflow, use [Three-Model Calibration Review Design](../../docs/proposal.md).

## Workflow For An Unclassified Question

98 unclassified questions live in `raw/usabo-open-exam/markdown/analysis/data/open_exam_unclassified_questions.csv`.

1. Read the source question.
2. If the keyword taxonomy missed it, propose a subtopic from the existing list before adding a new one.
3. Record the decision and reasoning on [audit-queue.md](audit-queue.md) until a stable home exists.
4. Update the relevant subtopic page once the classification is reviewed.

## Regeneration And Drift

Counts, stage shares, and reasoning rates in the wiki are snapshots from the analysis run dated 2026-05-08. When `raw/usabo-open-exam/markdown/analysis/` is regenerated:

1. Re-read [open_exam_consolidated_subtopic_analysis.md](../../raw/usabo-open-exam/markdown/analysis/open_exam_consolidated_subtopic_analysis.md).
2. Diff against the numbers cited on `index.md`, stage pages, and reasoning pages.
3. Update only the cells that changed. Do not rewrite reviewed calibration entries unless the underlying classification changed.

## Out Of Scope For This Pass

- Full per-question curation across all 1082 questions.
- Campbell concept linking. Wait for the [Concept Wiki](../../docs/campbell-wiki/concept-wiki-design.md) to land.
- Public redistribution decisions. Private full-text per-question records are allowed in this repo, but public/shareable artifacts must remain paraphrased or original. Tracked in [audit-queue.md](audit-queue.md).
- Difficulty modeling beyond the four bands defined in [schema.md](schema.md).
