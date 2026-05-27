# Audit Queue

> **Note:** The calibration / original-question-generation framework this page was written for is **retired** (see [proposal.md](../../docs/proposal.md) §3). The USABO question corpus (`questions/`, `years/`, `subtopics/`) is kept; this hub doc is pending a rewrite for the new 5-pillar study system (question→chapter mapping + per-question analysis).

Known data-quality gaps, pending decisions, and unresolved items. Update entries when status changes; do not delete history without leaving a short outcome note.

## Source Data Issues

| Issue | Detail | Status | Owner | Action |
| --- | --- | --- | --- | --- |
| 2003 answer key missing | `raw/usabo-open-exam/markdown/2003/` has no `*_answer_key.json`. Year totals 35 parsed questions, not 50. | resolved | agent | Reconstructed from Markdown table in 2003_answer_key.json. |
| 2013 Q33 absent from key | Consolidated analysis flags missing entry. | open | unassigned | Verify against original source; either add or mark `answer_key_status: missing`. |
| 2019 question count | 47 parsed questions in `raw/usabo-open-exam/markdown/2019/2019_OpenExam.md`; source notes suggest 50. | open | unassigned | Re-extract or reconcile with the canonical PDF. |
| Disregarded / `OR` / multi-answer items | Several years carry irregular keys. | open | unassigned | Walk every year, normalize `answer_key_status` per [schema.md](schema.md). |
| 98 unclassified questions | `raw/usabo-open-exam/markdown/analysis/data/open_exam_unclassified_questions.csv`. | open | unassigned | Hand-classify, prioritize Recent and high-priority subtopic candidates first. |
| Keyword vocabulary lag | Misses lipid nanoparticles, NativePAGE, Cre-Lox, hyperactive transposon screens, modern sequencing workflows. Recent counts on subtopic pages should be treated as lower bounds. | open | unassigned | Extend keyword set in `raw/usabo-open-exam/markdown/analysis/code/`, regenerate, diff against wiki counts. |
| Pipeline 3-stage hardcode | `raw/usabo-open-exam/markdown/analysis/code/generate_consolidated_subtopic_analysis.py` hardcodes `STAGES = [(2003,2008),(2009,2013),(2014,2018)]` and raises `ValueError: Year outside configured stages` on any year ≥ 2019. The wiki uses a 4-stage model (Early/Middle/Late/Recent). | open | unassigned | Add a `Recent 2019-2024` stage to the script (one-line fix per Claude §10) and regenerate the consolidated analysis. |
| Reasoning-tag split | Legacy `data_figure_table` covers both quantitative (graphs, tables, traces) and visual-spatial (micrographs, gels, pedigree topology) items. Schema split into `quantitative_data_interpretation` + `visual_spatial`. | open | unassigned | After regenerating analysis with new tags, migrate per-question records and retire legacy tag. |
| `campbell_links` → `source_anchors` migration | Older records use single `campbell_links` field. Schema replaces with structured `source_anchors` covering Campbell, Alberts, Vander, Raven. | open | unassigned | Walk per-question records during review; migrate field shape. |

## Wiki Decisions Pending

| Decision | Tradeoff | Status |
| --- | --- | --- |
| Per-question record location | Generated Markdown pages under `questions/YYYY/QNN.md`; aggregate pages link to these pages. | decided |
| Paraphrase policy for private docs | Private per-question pages may include full official text. Aggregate pages and public/shareable outputs must stay paraphrased or original. | decided |
| Validation threshold | Define when an entry promotes from `reviewed` to `validated`. Two-reviewer rule recommended; needs sign-off. | undecided |
| Concept Wiki integration | When to populate `source_anchors` fields. Blocked on the [Concept Wiki](../../docs/campbell-wiki/concept-wiki-design.md). | blocked |

## Subtopic Coverage

Every subtopic in `raw/usabo-open-exam/markdown/analysis/data/open_exam_subtopic_summary.csv` has a page in `subtopics/`. New subtopics introduced by the keyword regeneration must be added to [schema.md](schema.md) and given a page before being used on a per-question record.

Adding a subtopic page does not change priority. Build sequence still walks the consolidated analysis from highest to lowest hits, but reviewers can always look up any subtopic that appears on the exam.

## Archetype Coverage

Every archetype from [§7 of the design doc](../../docs/proposal.md) has a page in `archetypes/`. The full slug list lives in [schema.md](schema.md). New archetypes introduced by reviewer work must be added to the schema and given a page before being used on a per-question record.

## Caveats To Repeat

- The current taxonomy is keyword-based and directional, not ground truth.
- Stage Q-counts differ (Early 285, Middle 250, Late 250, Recent 297). Always read raw counts against the denominator.
- Difficulty score is feature-based: it sees length, figures, calculations, and task-form markers; it does not measure conceptual depth.
- Priority score is a sequencing heuristic, not a probability forecast.
