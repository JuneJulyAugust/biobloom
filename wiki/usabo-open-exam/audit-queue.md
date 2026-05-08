# Audit Queue

Known data-quality gaps, pending decisions, and unresolved items. Update entries when status changes; do not delete history without leaving a short outcome note.

## Source Data Issues

| Issue | Detail | Status | Owner | Action |
| --- | --- | --- | --- | --- |
| 2003 answer key missing | `raw/markdown/2003/` has no `*_answer_key.json`. Year totals 35 parsed questions, not 50. | open | unassigned | Locate or reconstruct an authoritative key; until then, mark 2003 records `answer_key_status: missing`. |
| 2013 Q33 absent from key | Consolidated analysis flags missing entry. | open | unassigned | Verify against original source; either add or mark `answer_key_status: missing`. |
| 2019 question count | 47 parsed questions in `raw/markdown/2019/2019_OpenExam.md`; source notes suggest 50. | open | unassigned | Re-extract or reconcile with the canonical PDF. |
| Disregarded / `OR` / multi-answer items | Several years carry irregular keys. | open | unassigned | Walk every year, normalize `answer_key_status` per [schema.md](schema.md). |
| 98 unclassified questions | `raw/markdown/analysis/data/open_exam_unclassified_questions.csv`. | open | unassigned | Hand-classify, prioritize Recent and high-priority subtopic candidates first. |
| Keyword vocabulary lag | Misses lipid nanoparticles, NativePAGE, Cre-Lox, hyperactive transposon screens, modern sequencing workflows. | open | unassigned | Extend keyword set in `raw/markdown/analysis/code/`, regenerate, diff against wiki counts. |

## Wiki Decisions Pending

| Decision | Tradeoff | Status |
| --- | --- | --- |
| Per-question record location | Inline Markdown vs. structured YAML/JSON generating Markdown. | undecided |
| Paraphrase policy for private docs | How much paraphrase is acceptable while avoiding redistribution risk. | undecided |
| Validation threshold | Define when an entry promotes from `reviewed` to `validated`. Two-reviewer rule recommended; needs sign-off. | undecided |
| Concept Wiki integration | When to populate `campbell_links` fields. Blocked on the [Concept Wiki](../../docs/concept-wiki-design.md). | blocked |

## Subtopic Coverage

Every subtopic in `raw/markdown/analysis/data/open_exam_subtopic_summary.csv` has a page in `subtopics/`. New subtopics introduced by the keyword regeneration must be added to [schema.md](schema.md) and given a page before being used on a per-question record.

Adding a subtopic page does not change priority. Build sequence still walks the consolidated analysis from highest to lowest hits, but reviewers can always look up any subtopic that appears on the exam.

## Archetype Coverage

Every archetype from [§7 of the design doc](../../docs/usabo-calibration-wiki-design.md#7-archetype-library) has a page in `archetypes/`. The full slug list lives in [schema.md](schema.md). New archetypes introduced by reviewer work must be added to the schema and given a page before being used on a per-question record.

## Caveats To Repeat

- The current taxonomy is keyword-based and directional, not ground truth.
- Stage Q-counts differ (Early 285, Middle 250, Late 250, Recent 297). Always read raw counts against the denominator.
- Difficulty score is feature-based: it sees length, figures, calculations, and task-form markers; it does not measure conceptual depth.
- Priority score is a sequencing heuristic, not a probability forecast.
